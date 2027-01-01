import type {
  ArenaThemeId,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeTributeState,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { buildMegaBiome, type BuiltMegaBiome } from './biomes/biomeBuilder';
import { applyCriticalInjury } from './injuriesAndNeeds';

function isTributeDowned(state: EngineState, t: TributeState): boolean {
  const lim = state.config.criticalInjuryLimit;
  if (lim === null) return false;
  return Boolean(t.pendingCriticalDeath && t.criticalInjuries.length >= lim);
}

/** Strict Yautja Honor Code: unarmed, rock-wielding, gravely wounded (2+ critical injuries), or downed tributes are unworthy prey. */
function isWorthyArmedPrey(state: EngineState, t: TributeState): boolean {
  if (!t.weaponId) return false;
  if (t.weaponId === 'stones' || t.weaponId === 'rock') return false;
  if (isTributeDowned(state, t)) return false;
  if (t.criticalInjuries.length >= 2) return false;
  return true;
}

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const PYRAMID_INTERIOR: LocationId[] = ['cornucopia', 'forest', 'lake'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function ensureTributeBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'classic');
  return theme.locationLabels[loc];
}

export function isPredatorJungleBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'predator_jungle';
}

export function isAvpPyramidBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'avp_pyramid';
}

export function isPredatorFranchiseBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'predator_jungle' || id === 'avp_pyramid';
}

function recordEnemyKill(t: TributeState, label: string): void {
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + 1;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  t.randomEnemyKillsByType[label] = (t.randomEnemyKillsByType[label] ?? 0) + 1;
}

function hasHeavyCommandoWeapon(t: TributeState): boolean {
  return (
    t.weaponId === 'pred_m134_minigun' ||
    t.weaponId === 'pred_m16_m203' ||
    t.weaponId === 'pred_explosive_bow' ||
    t.weaponId === 'pred_plasmacaster' ||
    t.weaponId === 'pred_yautja_wristblades'
  );
}

function hasAvpHeavyWeapon(t: TributeState): boolean {
  return (
    t.weaponId === 'avp_plasmacaster' ||
    t.weaponId === 'avp_combistick' ||
    t.weaponId === 'avp_shuriken' ||
    t.weaponId === 'avp_xeno_tail_spear' ||
    t.weaponId === 'avp_thermal_lance'
  );
}

// ============================================================================
// BIOME 1: VAL VERDE JUNGLE (PREDATOR, 1987 — predator_jungle)
// ============================================================================
export const PREDATOR_JUNGLE_MEGA_BIOME: BuiltMegaBiome = buildMegaBiome({
  id: 'predator_jungle',
  name: 'Val Verde Jungle (Predator)',
  tagline: 'Cloaked canopy stalker, thermal vision, cold river mud & Yautja Honor Code',
  description:
    'A sweltering Central American guerrilla warzone stalked from the triple canopy by a single cloaked Yautja Jungle Hunter. Unarmed or downed tributes are spared by the Yautja Honor Code while heavily armed commandos build a Heat Signature that draws tri-dot plasma fire. Coat yourself in cold riverbank mud at the Waterfall Gorge to vanish from thermal vision, rig guerrilla deadfall traps in the Ravine, draw bioluminescent green blood, and survive the Hunter’s wrist-nuke self-destruct to make the Chopper LZ!',
  backdrop: 'alien_biomes',
  accentHex: '#F97316',
  accent2Hex: '#EF4444',
  skyPalette: ['#07120A', '#132617', '#040905'],
  groundHex: '#0A160D',
  dayOverlayTint: 'rgba(249, 115, 22, 0.14)',
  nightOverlayTint: 'rgba(5, 14, 8, 0.56)',
  locations: {
    cornucopia: {
      label: 'Guerrilla Outpost & Chopper LZ',
      narrative: 'the Guerrilla Outpost & Chopper LZ',
      desc: 'Smoking insurgent camp, ammo crates & the helicopter extraction clearing',
      icon: 'compass',
      slug: 'chopper_lz',
    },
    forest: {
      label: 'Triple-Canopy Rain Forest',
      narrative: 'the Triple-Canopy Rain Forest',
      desc: 'Steaming jungle vines, towering kapok limbs & shimmering optical-cloak branches',
      icon: 'trees',
      slug: 'canopy_jungle',
    },
    field: {
      label: 'Fallen-Log Ravine & Trap Clearing',
      narrative: 'the Fallen-Log Ravine',
      desc: 'Mossy deadfall timber, counterweight trap lines & mud-masked ambush gullies',
      icon: 'mountain',
      slug: 'trap_ravine',
    },
    lake: {
      label: 'Muddy Waterfall & River Gorge',
      narrative: 'the Muddy Waterfall & River Gorge',
      desc: 'Plunging jungle rapids & cold clay mudbanks that block thermal vision',
      icon: 'droplets',
      slug: 'mud_waterfall',
    },
  },
  terrain: {
    climbFeatureNoun: 'moss-slick kapok canopy branch',
    climbActionVerb: 'hauls up a thick jungle vine into the triple canopy',
    perchSpotPhrase: 'crouched motionless along a steaming high canopy limb',
    perchInPhrase: 'up in the misted rainforest canopy',
    perchUpPhrase: 'high among the tangled kapok boughs',
    perchBelowPhrase: 'beneath a fallen mossy log in the ravine',
    perchWatchTarget: 'the shimmering tree-branches overhead',
    bluntImpactProp: 'a heavy counterweighted mahogany log',
    scavengeStashSpot: 'inside a captured guerrilla munitions bunker',
    scavengeWeaponSpot: 'slung beside a crashed UH-1 Huey fuselage',
    stealthBonus: 0.08,
    sponsorPriority: 'armor_med',
    craftingNote: 'INT 2+ tributes craft Cold Mud Camouflage & Counterweight Deadfall Traps to unmask the Jungle Hunter.',
  },
  randomEncounterMultiplier: 1.06,
  predatorEncounterWeightMultiplier: 1.15,
  weatherMultipliers: { rain: 1.5, heatwave: 1.9, freezing: 0.05, fog: 1.4 },
  scarcity: {
    foodHuntMultiplier: 1.05,
    waterSearchMultiplier: 1.25,
    lakeWaterSource: 'cold mountain cascades at the Muddy Waterfall & River Gorge',
    otherWaterSource: 'rainwater catch-basins and commando canteens at the Guerrilla Outpost',
  },
  huntingGame: {
    large: ['feral jungle tapir', 'jungle tapirs', 'a'],
    small: ['wild boar piglet', 'jungle wild boars', 'a'],
    bird: ['scarlet rainforest macaw', 'rainforest macaws', 'a'],
  },
  wildlife: {
    snake: {
      name: 'Val Verde Fer-de-Lance Viper',
      encounterIntro: 'coils out of wet fern litter with blazing heat-sensing fangs',
      deathCause: 'bitten by a Val Verde Fer-de-Lance Viper',
      ambushStyle: 'venom',
    },
    boar: {
      name: 'Armed Guerrilla Recon Scout',
      encounterVerb: 'opens automatic AK fire from a camouflaged bunker',
      deathCause: 'gunned down by a Val Verde Guerrilla Recon Scout',
      meatLbs: 0,
      combatScore: 7,
    },
    bear: {
      name: 'Insurgent Heavy Machine-Gun Team',
      encounterVerb: 'sweeps the undergrowth with tracer fire and frag grenades',
      deathCause: 'cut down by an Insurgent Heavy MG Team',
      meatLbs: 0,
      combatScore: 10,
    },
    bloodMoonApex: {
      name: 'Unmasked Yautja Jungle Hunter',
      plural: 'Yautja Hunters',
      bloodCrazedLabel: 'the roaring Unmasked Yautja Jungle Hunter',
      leapIntro: 'clicks fiercely from the crimson canopy and drops straight onto the trail with twin wristblades extended',
      deathCause: 'claimed as a trophy skull by the Yautja Jungle Hunter',
      fleeDeathCause: 'pierced by a tri-dot Plasmacaster bolt from the Jungle Hunter',
      woundVerb: 'slashes deep with twin serrated Yautja wristblades',
      meatLbs: 0,
      combatScore: 15,
    },
  },
  hazards: {
    quicksandName: 'sinking black river-gorge mud pit',
    quicksandDeathCause: 'pulled beneath a sinking river-gorge mud pit',
    trackerJackersName: 'Swarming Jungle Bullet Ants',
    jabberJaysName: 'Mimicked “Over Here!” Voice Echoes',
    poisonBerriesName: 'Venomous Jungle Nightshade Berries',
    poisonShortName: 'venomous nightshade',
    edibleForageName: 'guerrilla C-rations & wild jungle plantains',
    suspiciousForageName: 'glossy crimson jungle berries',
    memorialOfferings: {
      scatter: 'brass shell casings and damp ferns',
      cover: 'a rain-soaked olive poncho',
      wreath: 'a braided loop of jungle vines and dog-tags',
    },
    disabledHazards: ['poison_berries'],
  },
  uniqueMechanics: {
    craftable: {
      itemName: 'Mud-Masked Guerrilla Deadfall Kit',
      bonusType: 'stealth_cloak',
      bonusSummary: 'Masks thermal heat signatures and rigs lethal counterweight traps against the Jungle Hunter.',
      craftLog: (n, poss) =>
        `${n} lashes sharpened stakes, claymore wire, and cold riverbank clay into ${poss} Mud-Masked Guerrilla Deadfall Kit.`,
    },
    passiveTwist: { id: 'high_lethality_firearms', label: 'Yautja Thermal Hunt & Cold Mud Camouflage' },
    guideSummary: {
      crafting: 'Tributes at the Muddy Waterfall coat themselves in cold mud (blocking Thermal Vision!) and rig Counterweight Deadfall Traps in the Ravine.',
      weatherAndTwists: 'The cloaked Yautja Jungle Hunter spares unarmed/downed tributes by Honor Code, tracks high Heat Signatures, bleeds glowing green blood, unmasks below 42% HP, and triggers a Mini-Nuke Wrist Bomb when mortally wounded.',
      specialNotes: 'Equipped with M134 “Ol’ Painless” Miniguns, M16A2/M203 Rifles, Survival Machetes, Explosive Bows, and lootable Yautja Wristblades, Plasmacasters, & Thermal Bio-Masks.',
    },
  },
  events: [
    {
      id: 'drones',
      loc: 'forest',
      slug: 'tridot_laser_sweep',
      eventName: 'Tri-Dot Plasmacaster Canopy Sweep',
      effectKind: 'drones',
      motif: 'laser_drones',
      verbDeath: 'blasted apart by a tri-dot Plasmacaster beam from the canopy',
      failPhrase: 'freezes as three glowing crimson laser dots lock onto {poss} chest a split-second before blue plasma detonates',
      introText: 'Chilling metallic clicks echo through the Triple-Canopy Rain Forest as tri-dot crimson lasers sweep across the undergrowth!',
      injuryKind: 'burn',
      escapePhrase: 'dives behind a thick mahogany trunk and breaks line-of-sight out of {loc}!',
      secondaryEffect: 'drone_sweep',
      palette: ['#09170B', '#DC2626', '#040B06', '#F97316'],
    },
    {
      id: 'fire',
      loc: 'forest',
      slug: 'contact_minigun_barrage',
      eventName: '“Contact!” Defoliating Minigun Barrage',
      effectKind: 'fire',
      motif: 'artillery_barrage',
      verbDeath: 'shredded in the blind “Contact!” defoliating crossfire',
      failPhrase: 'is caught in a deafening wall of 7.62mm tracer fire and 40mm grenades shredding every tree trunk for a hundred yards',
      introText: '“CONTACT!” Panicked commando fire erupts across the Triple-Canopy Rain Forest—mowing down entire acres of jungle in roaring tracers and grenade blasts!',
      injuryKind: 'claw_gash',
      escapePhrase: 'hits the muddy dirt beneath a tangled root-wall and crawls out of {loc}!',
      palette: ['#1E0F06', '#EA580C', '#0B0603', '#FACC15'],
    },
    {
      id: 'collapse',
      loc: 'field',
      slug: 'guerrilla_claymore_field',
      eventName: 'Rigged Guerrilla Claymore & Deadfall Chain',
      effectKind: 'collapse',
      motif: 'fire_blaze',
      verbDeath: 'blown apart by chained guerrilla claymore mines',
      failPhrase: 'snags a mud-hidden tripwire, detonating a cascading line of directional claymores and swinging spike logs',
      introText: 'A snapped tripwire sets off a chain reaction of claymore mines and falling timber deadfalls across the Fallen-Log Ravine!',
      injuryKind: 'str_check',
      escapePhrase: 'vaults a burning log barricade and clears {loc}!',
      strCheck: {
        passPhrase: 'throws aside a crashing deadfall limb and sprints out of {loc}!',
        failPhrase: 'is slammed into the ravine mud beneath a massive counterweight log',
        cause: 'crushed in the Fallen-Log Ravine trap cascade',
      },
      palette: ['#1C1108', '#D97706', '#0C0703', '#F97316'],
    },
    {
      id: 'acid_fog',
      loc: 'field',
      slug: 'thermal_heatwave_haze',
      eventName: 'Blistering Val Verde Thermal Heat-Haze',
      effectKind: 'acid_fog',
      motif: 'toxic_gas',
      verbDeath: 'collapsed from heatstroke beneath the relentless Val Verde sun',
      failPhrase: 'reels dizzy in suffocating 115°F jungle humidity that makes every moving body glow white-hot on infrared sensors',
      introText: 'Suffocating equatorial heat settles over the Fallen-Log Ravine—every heartbeat and sweat-soaked uniform flares blinding white on thermal vision!',
      injuryKind: 'poison',
      escapePhrase: 'staggers into cool canopy shade and clears {loc}!',
      palette: ['#260B06', '#EA580C', '#120503', '#FDE047'],
    },
    {
      id: 'tidal',
      loc: 'lake',
      slug: 'monsoon_waterfall_surge',
      eventName: 'Flash Monsoon Waterfall Surge',
      effectKind: 'tidal',
      motif: 'flood_wave',
      verbDeath: 'swept over the rocky falls by the flash monsoon river surge',
      failPhrase: 'loses footing as a raging brown torrent strips mud camouflage clean off {poss} skin and hurls {poss} gear downstream',
      introText: 'A sudden tropical cloudburst swells the Muddy Waterfall & River Gorge into a roaring flash flood—washing away riverbank mud camouflage!',
      injuryKind: 'blunt',
      escapePhrase: 'clings to an overhanging jungle root and scrambles clear of {loc}!',
      palette: ['#05191A', '#0F766E', '#020C0D', '#38BDF8'],
    },
    {
      id: 'mutts',
      loc: 'lake',
      slug: 'gorge_canopy_ambush',
      eventName: 'River-Gorge Shimmering Ambush',
      effectKind: 'mutts',
      motif: 'blood_hunt',
      verbDeath: 'ambushed and claimed at the River Gorge by the cloaked Hunter',
      failPhrase: 'sees water ripple around invisible feet one second before twin wristblades flash in the spray',
      introText: 'A translucent distortion splashes straight out of the Muddy Waterfall—water sparks short-circuiting the Jungle Hunter’s cloak in mid-strike!',
      injuryKind: 'claw_gash',
      escapePhrase: 'plunges beneath the churning falls and escapes {loc}!',
      palette: ['#061712', '#16A34A', '#020A07', '#4ADE80'],
    },
  ],
  finalEvents: [
    {
      id: 'dome',
      slug: 'chopper_lz_extraction',
      title: '“Get to the Choppa!” LZ Extraction Race',
      motif: 'artillery_barrage',
      intro: 'Distant rotor blades thunder across Val Verde! An extraction UH-1 Huey drops flares over the Guerrilla Outpost & Chopper LZ as perimeter napalm closes in—driving every last survivor toward the clearing!',
      failText: 'is cut off by the closing perimeter barrage before reaching the Chopper LZ',
      cause: 'killed during the Chopper LZ Extraction Race',
      useStr: false,
      palette: ['#1F0C05', '#EA580C', '#0B0502', '#FACC15'],
    },
    {
      id: 'mutts',
      slug: 'unmasked_hunter_rampage',
      title: 'The Unmasked Jungle Hunter’s Final Hunt',
      motif: 'apex_pack',
      intro: 'Dropping its cracked bio-mask with a spine-chilling roar, the Yautja Jungle Hunter stalks inward from the burning jungle—herding every last armed survivor into the Chopper LZ for an honorable duel!',
      failText: 'is claimed as a final trophy skull by the Unmasked Jungle Hunter',
      cause: 'claimed by the Unmasked Jungle Hunter',
      useStr: false,
      edgeHazard: {
        noun: 'the towering Unmasked Jungle Hunter stalking the perimeter clearing',
        causeNoun: 'the Unmasked Jungle Hunter',
        slipVerb: 'twin Yautja wristblades finish {obj} in a flash of green mist',
        mercyKill: false,
      },
      palette: ['#170808', '#B91C1C', '#090303', '#4ADE80'],
    },
    {
      id: 'birds',
      slug: 'napalm_airstrike_ring',
      title: 'Closing Napalm Air-Strike Containment Ring',
      motif: 'fire_blaze',
      intro: 'Low-flying strike jets blanket the outer Val Verde rainforest in roaring orange napalm—forcing every last survivor into the Guerrilla Outpost & Chopper LZ!',
      failText: 'is engulfed in the closing Val Verde napalm firestorm',
      cause: 'incinerated in the Val Verde Napalm Ring',
      useStr: false,
      palette: ['#260A04', '#DC2626', '#100402', '#FDE047'],
    },
    {
      id: 'blizzard',
      slug: 'wrist_nuke_shockwave',
      title: 'Yautja Wrist-Gauntlet Self-Destruct Shockwave',
      motif: 'collapse_quake',
      intro: 'Mimicked maniacal laughter echoes from the jungle floor as glowing red Yautja glyphs count down to zero—a blinding blue-white plasma shockwave sweeps inward toward the Chopper LZ!',
      failText: 'is vaporized by the Yautja wrist-gauntlet mini-nuke blast wave',
      cause: 'vaporized by the Yautja Self-Destruct Blast Wave',
      useStr: true,
      palette: ['#0A1624', '#38BDF8', '#04090F', '#EF4444'],
    },
  ],
  weaponOverrides: {
    bow: ['pred_explosive_bow', 'pred_m16_m203'],
    crossbow: ['pred_m16_m203', 'pred_m134_minigun'],
    longsword: ['pred_m134_minigun', 'pred_m16_m203'],
    battleaxe: ['pred_m134_minigun', 'pred_survival_machete'],
    mace: ['pred_survival_machete', 'pred_desert_eagle'],
    shortsword: ['pred_mp5_smg', 'pred_survival_machete'],
    daggers: ['pred_desert_eagle', 'pred_survival_machete'],
    knife: ['pred_survival_machete', 'pred_desert_eagle'],
    spear: ['pred_explosive_bow', 'pred_mp5_smg'],
  },
  armorOverrides: {
    padded: 'pred_jungle_fatigues',
    leather: 'pred_kevlar_flak',
    chainmail: 'pred_mud_camo_rig',
    kevlar: 'pred_yautja_biomask',
  },
  siteTheme: {
    subtitle: 'Val Verde jungle shadow, infrared thermal orange & tri-dot laser red',
    displayFont: "'Oswald', 'Chakra Petch', sans-serif",
    sansFont: "'IBM Plex Sans', system-ui, sans-serif",
    monoFont: "'Share Tech Mono', 'JetBrains Mono', monospace",
    googleFontsQuery:
      'family=Oswald:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Share+Tech+Mono',
    palette: {
      bg: '#040906',
      surface: '#0B130E',
      surfaceAlt: '#070D09',
      surfaceElevated: '#132018',
      border: '#24382B',
      accent: '#F97316',
      accentHover: '#FB923C',
      accentFg: '#080503',
      accentSoftText: '#FDE047',
      textStrong: '#F4F7F4',
      text: '#DCE5DE',
      textSecondary: '#B1C2B6',
      textMuted: '#7E9484',
      textDim: '#55695B',
    },
  },
});

// ============================================================================
// BIOME 2: BOUVET ISLAND PYRAMID (ALIEN VS. PREDATOR, 2004 — avp_pyramid)
// ============================================================================
export const AVP_PYRAMID_MEGA_BIOME: BuiltMegaBiome = buildMegaBiome({
  id: 'avp_pyramid',
  name: 'Bouvet Island Pyramid (AVP)',
  tagline: 'Three-way war: Shifting Pyramid, 3 Youngblood Predators, Grid & Chained Queen',
  description:
    'Two thousand feet beneath a frozen Antarctic whaling station lies a sacrificial Yautja pyramid—a brutal three-way war between human tributes, three Youngblood Predators (Scar, Celtic, and Chopper) seeking their Plasmacasters for their Blooding Ritual, and an awakening Xenomorph Hive led by Grid and the Chained Queen. Obsidian walls shift every few phases to trap rivals, Xenomorphs and Predators battle each other across the map, and slaying a Xenomorph can earn a Blood-Marked Human–Yautja Truce before the Queen breaks her chains and storms the frozen surface!',
  backdrop: 'meso_pyramid',
  accentHex: '#22D3EE',
  accent2Hex: '#A3E635',
  skyPalette: ['#040B14', '#0E1F33', '#03070D'],
  groundHex: '#0A1320',
  dayOverlayTint: 'rgba(34, 211, 238, 0.13)',
  nightOverlayTint: 'rgba(4, 10, 20, 0.56)',
  locations: {
    cornucopia: {
      label: 'Sacrificial Chamber & Blooding Altar',
      narrative: 'the Sacrificial Chamber',
      desc: 'Ancient carved altar & the sealed sarcophagus holding three Yautja Plasmacasters',
      icon: 'landmark',
      slug: 'sacrificial_chamber',
    },
    forest: {
      label: 'Shifting Obsidian Maze Corridors',
      narrative: 'the Shifting Obsidian Maze',
      desc: 'Grinding Mesoamerican stone passages that rearrange every few phases into kill-rooms',
      icon: 'rubble',
      slug: 'obsidian_maze',
    },
    field: {
      label: 'Frozen Whaling Station Surface',
      narrative: 'the Frozen Whaling Station Surface',
      desc: 'Subzero Antarctic blizzard ruins above the melted 2,000-foot ice tunnel',
      icon: 'snowflake',
      slug: 'whaling_station',
    },
    lake: {
      label: 'Sub-Glacial Queen’s Chained Vault',
      narrative: 'the Queen’s Chained Vault',
      desc: 'Freezing subterranean abyss where the enslaved Xenomorph Queen lays eggs on stone conveyors',
      icon: 'ice',
      slug: 'queen_vault',
    },
  },
  terrain: {
    climbFeatureNoun: 'carved obsidian pyramid frieze',
    climbActionVerb: 'scrambles up a carved obsidian statue ledge',
    perchSpotPhrase: 'crouched atop a towering carved Yautja pillar',
    perchInPhrase: 'above the grinding obsidian maze arches',
    perchUpPhrase: 'high on a frost-rimed whaling crane',
    perchBelowPhrase: 'behind a cracked sacrificial stone sarcophagus',
    perchWatchTarget: 'the shadowed pyramid lintels above',
    bluntImpactProp: 'a fallen carved basalt hieroglyph block',
    scavengeStashSpot: 'inside a sealed Weyland polar gear crate',
    scavengeWeaponSpot: 'wedged beside a fallen Youngblood’s trophy rack',
    stealthBonus: 0.05,
    sponsorPriority: 'warmth',
    craftingNote: 'Slay Xenomorphs to earn a Blood-Marked Yautja Truce with an Acid-Proof Head-Shield & Tail-Spear.',
  },
  randomEncounterMultiplier: 1.14,
  predatorEncounterWeightMultiplier: 1.22,
  weatherMultipliers: { rain: 0.25, heatwave: 0.1, freezing: 2.0, fog: 1.3 },
  scarcity: {
    foodHuntMultiplier: 0.85,
    waterSearchMultiplier: 0.9,
    lakeWaterSource: 'insulated Weyland expedition thermos crates beside the Queen’s Vault',
    otherWaterSource: 'Weyland expedition heated canteens and emergency polar supply lockers',
    needsMode: 'scavenge',
  },
  huntingGame: {
    large: ['expedition supply-sled cache', 'Weyland polar ration crates', 'an'],
    small: ['frozen emergency MRE pack', 'polar MRE packs', 'a'],
    bird: ['antarctic petrel', 'antarctic petrels', 'an'],
  },
  wildlife: {
    snake: {
      name: 'Conveyor-Hatched Facehugger',
      encounterIntro: 'springs out of a stone sacrificial urn straight for the throat',
      deathCause: 'latched and implanted by a Pyramid Facehugger',
      ambushStyle: 'venom',
    },
    boar: {
      name: 'Pyramid Xenomorph Drone',
      encounterVerb: 'drops silently off an obsidian ceiling carving with dripping acid jaws',
      deathCause: 'mauled by a Pyramid Xenomorph Drone',
      meatLbs: 0,
      combatScore: 9,
    },
    bear: {
      name: 'Cloaked Yautja Hunter',
      encounterVerb: 'decloaks in a crackle of blue static wielding a telescoping Combi-Stick',
      deathCause: 'claimed by a Yautja Hunter in the Pyramid',
      meatLbs: 0,
      combatScore: 12,
    },
    bloodMoonApex: {
      name: 'The Unchained Bouvet Xenomorph Queen',
      plural: 'Xenomorph Queens',
      bloodCrazedLabel: 'the raging Unchained Xenomorph Queen',
      leapIntro: 'shatters ancient Yautja chains and charges across the Antarctic ice with roaring venom',
      deathCause: 'impaled by the Unchained Xenomorph Queen',
      fleeDeathCause: 'crushed beneath the Unchained Xenomorph Queen',
      woundVerb: 'rips through steel and parka with a barbed 16-foot tail',
      meatLbs: 0,
      combatScore: 16,
    },
  },
  hazards: {
    quicksandName: 'bottomless sub-glacial ice crevasse',
    quicksandDeathCause: 'plummeted down a bottomless Antarctic ice crevasse',
    trackerJackersName: 'Skittering Pyramid Facehugger Brood',
    jabberJaysName: 'Grinding Stone-Slab Acoustic Echoes',
    poisonBerriesName: 'Boiling Molecular Acid-Blood Pools',
    poisonShortName: 'molecular acid pools',
    edibleForageName: 'Weyland polar expedition rations',
    suspiciousForageName: 'acid-corroded expedition canisters',
    memorialOfferings: {
      scatter: 'frost crystals and obsidian dust',
      cover: 'a weathered Weyland thermal parka',
      wreath: 'a carved stone glyph ring',
    },
    disabledHazards: ['poison_berries', 'jabber_jays'],
  },
  uniqueMechanics: {
    craftable: {
      itemName: 'Acid-Reinforced Obsidian Buckler',
      bonusType: 'hazard_ward',
      bonusSummary: 'Deflects molecular acid splash and stabilizes combat footing inside shifting pyramid halls.',
      craftLog: (n, poss) =>
        `${n} straps carved basalt and salvaged Weyland plating into ${poss} Acid-Reinforced Obsidian Buckler.`,
    },
    passiveTwist: { id: 'freezing_chill', label: 'Shifting Pyramid & Three-Way Faction War' },
    guideSummary: {
      crafting: 'Slay Xenomorphs or assist a Youngblood Predator to earn a Blood-Marked Human–Yautja Truce, unlocking a Xenomorph Acid-Proof Head-Shield & Tail-Spear.',
      weatherAndTwists: 'Every 2–3 phases the Pyramid’s obsidian walls shift! Three Youngblood Predators (Scar, Celtic, Chopper) race to reclaim Plasmacasters from the Sacrificial Chamber while clashing with Grid and the Xenomorph Hive.',
      specialNotes: 'Stealing a Plasmacaster enrages the Predators. Late game, the Unchained Queen bursts onto the Frozen Whaling Station Surface as a Yautja wrist-bomb counts down to collapse the pyramid!',
    },
  },
  events: [
    {
      id: 'collapse',
      loc: 'forest',
      slug: 'pyramid_wall_shift',
      eventName: 'Pyramid Obsidian Slab-Shift Crush',
      effectKind: 'collapse',
      motif: 'collapse_quake',
      verbDeath: 'crushed flat between grinding obsidian pyramid walls',
      failPhrase: 'is caught in a closing hallway as hundred-ton Mesoamerican stone doors slam together with deafening thunder',
      introText: 'Ancient gears rumble beneath Bouvet Island—the Shifting Obsidian Maze rearranges violently, sealing corridors and crushing anyone caught in the doorways!',
      injuryKind: 'str_check',
      escapePhrase: 'dives under a descending obsidian lintel and clears {loc}!',
      strCheck: {
        passPhrase: 'wedges a steel bar under the closing slab and rolls out of {loc}!',
        failPhrase: 'is pinned as the colossal obsidian wall snaps shut',
        cause: 'crushed by shifting Pyramid walls',
      },
      palette: ['#09101C', '#0284C7', '#04080F', '#22D3EE'],
    },
    {
      id: 'mutts',
      loc: 'forest',
      slug: 'grid_pack_raid',
      eventName: 'Grid’s Acid-Splash Warrior Pack Raid',
      effectKind: 'mutts',
      motif: 'swarm_creatures',
      verbDeath: 'torn apart in the dark by Grid and the Pyramid Warriors',
      failPhrase: 'hears clicking mandibles echo off carved stone moments before Grid’s scarred Warriors pounce from the shadows',
      introText: 'Net-scarred alpha Warrior Grid leads a hissing tide of Xenomorphs straight through the Shifting Obsidian Maze!',
      injuryKind: 'claw_gash',
      escapePhrase: 'hurls a blazing crimson flare down the corridor and escapes {loc}!',
      palette: ['#06130E', '#16A34A', '#020806', '#A3E635'],
    },
    {
      id: 'blizzard',
      loc: 'field',
      slug: 'antarctic_whiteout',
      eventName: 'Bouvet Island Subzero Whiteout Blizzard',
      effectKind: 'blizzard',
      motif: 'ice_blizzard',
      verbDeath: 'frozen solid in the Bouvet Island Antarctic whiteout',
      failPhrase: 'is blinded by minus-60°F katabatic sleet whipping across the rusted whaling station catwalks',
      introText: 'A ferocious Antarctic polar gale slams the Frozen Whaling Station Surface, plunging visibility to zero in seconds!',
      injuryKind: 'hypothermia',
      escapePhrase: 'drops into a rusted boiler shed and clears {loc}!',
      secondaryEffect: 'hypothermia_chill',
      palette: ['#061424', '#0EA5E9', '#030A14', '#BAE6FD'],
    },
    {
      id: 'drones',
      loc: 'field',
      slug: 'yautja_net_combistick',
      eventName: 'Cloaked Yautja Razor-Net & Combi-Stick Ambush',
      effectKind: 'drones',
      motif: 'laser_drones',
      verbDeath: 'sliced apart by a constricting Yautja Razor-Net on the ice',
      failPhrase: 'is slammed against a rusted whale-oil tank by a tightening alien razor-wire net',
      introText: 'Shimmering silhouettes bound across the Frozen Whaling Station rooftops—hurling Yautja Razor-Nets and spinning Shurikens into the blizzard!',
      injuryKind: 'claw_gash',
      escapePhrase: 'slices free with a thermal blade and dives out of {loc}!',
      palette: ['#091224', '#EF4444', '#040812', '#22D3EE'],
    },
    {
      id: 'acid_fog',
      loc: 'lake',
      slug: 'conveyor_egg_hatching',
      eventName: 'Conveyor Egg-Chamber Mass Hatching',
      effectKind: 'acid_fog',
      motif: 'toxic_gas',
      verbDeath: 'overwhelmed as dozens of Ovomorph eggs open inside the Queen’s Vault',
      failPhrase: 'watches stone conveyor chains crank forward as rows of leathery eggs peel open in steaming green mist',
      introText: 'Ancient iron chains groan in the Sub-Glacial Queen’s Vault—rows of Ovomorph eggs slide upward and peel open simultaneously!',
      injuryKind: 'poison',
      escapePhrase: 'scrambles up an icy sacrificial stairwell and escapes {loc}!',
      palette: ['#061712', '#65A30D', '#030A07', '#BEF264'],
    },
    {
      id: 'tidal',
      loc: 'lake',
      slug: 'queen_chain_quake',
      eventName: 'Queen’s Chain-Rattle Glacial Surge',
      effectKind: 'tidal',
      motif: 'flood_wave',
      verbDeath: 'swept into freezing glacial meltwater as the Queen strains her chains',
      failPhrase: 'loses footing as colossal ice pillars shatter and send a freezing wave roaring across the Vault floor',
      introText: 'An ear-splitting shriek shakes the Sub-Glacial Queen’s Vault as the enslaved Matriarch wrenches at her steel restraints, collapsing the ice shelf!',
      injuryKind: 'blunt',
      escapePhrase: 'leaps onto a dry obsidian altar ledge and clears {loc}!',
      palette: ['#041321', '#0369A1', '#020912', '#38BDF8'],
    },
  ],
  finalEvents: [
    {
      id: 'mutts',
      slug: 'unchained_queen_surface',
      title: 'The Unchained Queen’s Surface Rampage',
      motif: 'apex_pack',
      intro: 'Shattered steel chains thunder up the 2,000-foot ice shaft! The towering Xenomorph Queen bursts free onto the snow, driving every last human and Predator into a desperate showdown at the Sacrificial Chamber & Whaling Ruins!',
      failText: 'is skewered by the Unchained Xenomorph Queen’s barbed tail',
      cause: 'impaled by the Unchained Bouvet Xenomorph Queen',
      useStr: false,
      edgeHazard: {
        noun: 'the colossal Unchained Xenomorph Queen tearing through the ice-rimed wreckage',
        causeNoun: 'the Unchained Xenomorph Queen',
        slipVerb: 'an acid-dripping inner jaw finishes {obj} in the freezing dark',
        mercyKill: false,
      },
      palette: ['#04121E', '#15803D', '#02080E', '#A3E635'],
    },
    {
      id: 'dome',
      slug: 'pyramid_self_destruct',
      title: 'Yautja Wrist-Bomb Pyramid Collapse',
      motif: 'fire_blaze',
      intro: 'A fallen Youngblood activates a Yautja self-destruct gauntlet inside the Sacrificial Chamber! Blinding blue plasma fire roars up every pyramid passage as the ancient complex implodes!',
      failText: 'is vaporized as the Bouvet Island Pyramid implodes in blue Yautja fire',
      cause: 'vaporized in the Bouvet Pyramid Self-Destruct',
      useStr: false,
      palette: ['#081426', '#0284C7', '#030812', '#22D3EE'],
    },
    {
      id: 'blizzard',
      slug: 'bouvet_polar_superstorm',
      title: 'Catastrophic Bouvet Island Polar Superstorm',
      motif: 'ice_blizzard',
      intro: 'The Antarctic glacier cracks wide open under a minus-80°F superstorm—sealing the outer ice fields and forcing every survivor into one final freezing kill-box!',
      failText: 'freezes solid in the Bouvet Island polar superstorm',
      cause: 'frozen in the Bouvet Polar Superstorm',
      useStr: true,
      palette: ['#061529', '#0EA5E9', '#020812', '#E0F2FE'],
    },
    {
      id: 'birds',
      slug: 'elder_ship_dropzone',
      title: 'Yautja Elder Ship Drop-Zone Siege',
      motif: 'laser_drones',
      intro: 'A colossal triangular Yautja Mothership decloaks through the Antarctic clouds, flooding the ice with blue plasma beacons as remaining Warriors and Hunters converge for the final reckoning!',
      failText: 'is caught in the three-way crossfire beneath the Yautja Mothership',
      cause: 'eliminated in the Bouvet Drop-Zone Three-Way Siege',
      useStr: false,
      palette: ['#090E21', '#DC2626', '#040610', '#22D3EE'],
    },
  ],
  weaponOverrides: {
    bow: ['avp_shuriken', 'avp_netgun'],
    crossbow: ['avp_netgun', 'avp_weyland_shotgun'],
    longsword: ['avp_combistick', 'avp_thermal_lance'],
    battleaxe: ['avp_thermal_lance', 'avp_weyland_shotgun'],
    mace: ['avp_weyland_shotgun', 'avp_thermal_lance'],
    shortsword: ['avp_combistick', 'avp_weyland_shotgun'],
    daggers: ['avp_shuriken', 'avp_flare_gun'],
    knife: ['avp_flare_gun', 'avp_thermal_lance'],
    spear: ['avp_combistick', 'avp_netgun'],
  },
  armorOverrides: {
    padded: 'avp_arctic_parka',
    leather: 'avp_thermal_suit',
    chainmail: 'avp_xeno_head_shield',
    kevlar: 'avp_yautja_mesh',
  },
  siteTheme: {
    subtitle: 'Antarctic obsidian stone, Yautja plasma cyan & Xenomorph acid lime',
    displayFont: "'Chakra Petch', 'Cinzel', sans-serif",
    sansFont: "'IBM Plex Sans', system-ui, sans-serif",
    monoFont: "'Share Tech Mono', 'JetBrains Mono', monospace",
    googleFontsQuery:
      'family=Chakra+Petch:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Share+Tech+Mono',
    palette: {
      bg: '#040911',
      surface: '#0B131F',
      surfaceAlt: '#070D17',
      surfaceElevated: '#132033',
      border: '#1F3550',
      accent: '#22D3EE',
      accentHover: '#67E8F9',
      accentFg: '#030810',
      accentSoftText: '#BEF264',
      textStrong: '#F1F5F9',
      text: '#D8E3EF',
      textSecondary: '#A8BBD0',
      textMuted: '#758BA3',
      textDim: '#4E6278',
    },
  },
});

// ============================================================================
// INITIALIZATION
// ============================================================================
export function initPredatorBiomesState(state: EngineState, rng: () => number): void {
  const biomeId = state.config.arenaThemeId;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const rosterN = Object.keys(state.tributes).length;

  if (biomeId === 'predator_jungle') {
    const packMode = state.config.predatorPackSize ?? 'standard';
    const baseHp = rosterN >= 48 ? 380 : rosterN >= 24 ? 290 : 215;
    const hunterMaxHp =
      packMode === 'clan_hunt'
        ? Math.round(baseHp * 1.45)
        : packMode === 'lone_hunter'
        ? Math.round(baseHp * 0.78)
        : baseHp;
    sys.predHunterAlive = true;
    sys.predHunterMaxHp = hunterMaxHp;
    sys.predHunterHp = hunterMaxHp;
    sys.predHunterLocation = 'forest';
    sys.predHunterCloaked = true;
    sys.predHunterUnmasked = false;
    sys.predHunterGreenBloodPhases = 0;
    sys.predHunterTrophySkulls = 0;
    sys.predHunterKilledNames = [];
    sys.predHunterSlayerName = null;
    sys.predHunterKillMethod = null;
    sys.predHunterSparedCount = 0;
    sys.predJungleTrapSectors = {};
    sys.predTrapHits = 0;
    sys.predSelfDestructPhases = null;
    sys.predSelfDestructLocation = null;
    sys.predSelfDestructVictims = [];
    sys.predChopperReady = false;
    sys.predChopperExtractedIds = [];
    sys.avpPredatorTributeKills = sys.avpPredatorTributeKills ?? 0;
    return;
  }

  if (biomeId === 'avp_pyramid') {
    const predMaxHp = rosterN >= 48 ? 220 : rosterN >= 24 ? 175 : 135;
    const queenMaxHp = rosterN >= 48 ? 460 : rosterN >= 24 ? 350 : 260;
    const gridMaxHp = rosterN >= 48 ? 200 : rosterN >= 24 ? 160 : 125;
    const packMode = state.config.predatorPackSize ?? 'standard';
    const xenoMode = state.config.xenoSwarmScaling ?? 'standard';
    const xenoMult = xenoMode === 'lone_stalker' ? 0.45 : xenoMode === 'swarm_overrun' ? 1.65 : 1.0;

    sys.avpShiftCountdown = 2;
    sys.avpShiftCount = 0;
    sys.avpSarcophagusCasters = packMode === 'clan_hunt' ? 5 : packMode === 'lone_hunter' ? 1 : 3;
    const fullPack = [
      {
        id: 'scar' as const,
        name: 'Scar',
        alive: true,
        hp: predMaxHp,
        maxHp: predMaxHp,
        location: 'forest' as LocationId,
        hasPlasmacaster: false,
        blooded: false,
        tributeKills: 0,
        xenoKills: 0,
        killedNames: [] as string[],
        allyTributeId: null as string | null,
        slayerName: null as string | null,
      },
      {
        id: 'celtic' as const,
        name: 'Celtic',
        alive: true,
        hp: predMaxHp + 15,
        maxHp: predMaxHp + 15,
        location: 'field' as LocationId,
        hasPlasmacaster: false,
        blooded: false,
        tributeKills: 0,
        xenoKills: 0,
        killedNames: [] as string[],
        allyTributeId: null as string | null,
        slayerName: null as string | null,
      },
      {
        id: 'chopper' as const,
        name: 'Chopper',
        alive: true,
        hp: predMaxHp - 10,
        maxHp: predMaxHp - 10,
        location: 'lake' as LocationId,
        hasPlasmacaster: false,
        blooded: false,
        tributeKills: 0,
        xenoKills: 0,
        killedNames: [] as string[],
        allyTributeId: null as string | null,
        slayerName: null as string | null,
      },
    ];
    if (packMode === 'lone_hunter') {
      sys.avpPredators = [fullPack[0]];
    } else if (packMode === 'clan_hunt') {
      sys.avpPredators = [
        ...fullPack,
        {
          id: 'wolf',
          name: 'Wolf (Cleaner)',
          alive: true,
          hp: predMaxHp + 35,
          maxHp: predMaxHp + 35,
          location: 'cornucopia',
          hasPlasmacaster: true,
          blooded: true,
          tributeKills: 0,
          xenoKills: 0,
          killedNames: [],
          allyTributeId: null,
          slayerName: null,
        },
        {
          id: 'elder',
          name: 'Yautja Elder',
          alive: true,
          hp: predMaxHp + 25,
          maxHp: predMaxHp + 25,
          location: 'forest',
          hasPlasmacaster: true,
          blooded: true,
          tributeKills: 0,
          xenoKills: 0,
          killedNames: [],
          allyTributeId: null,
          slayerName: null,
        },
      ];
    } else {
      sys.avpPredators = fullPack;
    }
    const queenEnabled = state.config.xenoQueenPresentEnabled !== false;
    sys.avpQueenAwakened = false;
    sys.avpQueenAlive = queenEnabled;
    sys.avpQueenUnchained = false;
    sys.avpQueenMaxHp = queenMaxHp;
    sys.avpQueenHp = queenEnabled ? queenMaxHp : 0;
    sys.avpQueenLocation = 'lake';
    sys.avpQueenKills = 0;
    sys.avpQueenKilledNames = [];
    sys.avpQueenSlayerName = null;
    if (state.config.xenoStartingHostEnabled) {
      const candidates = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => Boolean(t && t.alive));
      if (candidates.length > 0) {
        const host = pick(candidates, rng);
        if (!host.biomeState) host.biomeState = {};
        host.biomeState.nostromoFacehuggerStage = 1;
      }
    }
    sys.avpGridAlive = true;
    sys.avpGridMaxHp = gridMaxHp;
    sys.avpGridHp = gridMaxHp;
    sys.avpGridLocation = pick(['forest', 'lake'], rng);
    sys.avpGridKills = 0;
    sys.avpGridPredatorKills = 0;
    sys.avpGridKilledNames = [];
    sys.avpGridSlayerName = null;
    sys.avpWarriorsActive = Math.max(4, Math.min(64, Math.round(rosterN * 0.58 * xenoMult)));
    sys.avpWarriorsSlain = 0;
    sys.avpWarriorLocation = 'lake';
    sys.avpWarriorKills = 0;
    sys.avpWarriorKilledNames = [];
    sys.avpThreeWayClashes = 0;
    sys.avpHumanYautjaTruces = 0;
    sys.avpSelfDestructPhases = null;
    sys.avpElderHonorWinnerName = null;
    sys.avpPredatorXenoKills = 0;
    sys.avpXenoPredatorKills = 0;
    sys.avpPredatorTributeKills = 0;
    sys.avpXenoTributeKills = 0;
    sys.avpTotalClashes = 0;
    sys.avpPredatorsSlainByXenos = [];
  }
}

// ============================================================================
// STATUS TAGS & COMBAT BONUSES
// ============================================================================
export function getPredatorBiomesStatusTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs) return tags;
  if ((bs.predMudCamoPhases ?? 0) > 0) tags.push(`Cold Mud Camo (${bs.predMudCamoPhases}p)`);
  if ((bs.predHeatSignature ?? 0) >= 65) tags.push('High Heat Signature');
  if (bs.predThermalMaskActive || t.armorId === 'pred_yautja_biomask') tags.push('Yautja Thermal Vision');
  if (bs.avpBloodedByPredator) tags.push(`Blooded Ally (${bs.avpBloodedByPredator})`);
  if (bs.avpStolePlasmacaster) tags.push('Plasmacaster Thief');
  if (bs.avpHasXenoShield || t.armorId === 'avp_xeno_head_shield') tags.push('Acid-Proof Head-Shield');
  if ((bs.avpFacehuggerStage ?? 0) === 1) tags.push('Facehugger Incubating');
  if ((bs.avpFacehuggerStage ?? 0) >= 2) tags.push('CHESTBURSTER IMMINENT');
  return tags;
}

export function getPredatorBiomesCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if ((bs.predMudCamoPhases ?? 0) > 0) bonus += 1.1;
  if (bs.predThermalMaskActive || t.armorId === 'pred_yautja_biomask') bonus += 1.4;
  if (bs.avpBloodedByPredator) bonus += 1.5;
  if (bs.avpHasXenoShield || t.armorId === 'avp_xeno_head_shield') bonus += 0.9;
  if ((bs.avpFacehuggerStage ?? 0) >= 2) bonus -= 1.2;
  return bonus;
}

// ============================================================================
// FATAL SAVES (Mud Camo thermal slip / Yautja Ally intervention / Acid Shield)
// ============================================================================
export function tryPredatorBiomesFatalSave(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number
): boolean {
  const biomeId = state.config.arenaThemeId;
  const bs = victim.biomeState;
  if (!bs) return false;
  const p = getPronouns(victim);

  // Predator (1987): Cold Mud Camo lets victim slip right past a lethal Hunter/ambush kill!
  if (
    biomeId === 'predator_jungle' &&
    (bs.predMudCamoPhases ?? 0) > 0 &&
    !/self-destruct|mini-nuke|napalm/i.test(cause) &&
    rng() < 0.42
  ) {
    bs.predMudCamoPhases = Math.max(0, (bs.predMudCamoPhases ?? 1) - 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `COLD MUD CAMOUFLAGE SAVE! Pressing motionless against the wet clay riverbank, ${victim.name} vanishes completely from thermal infrared—letting lethal danger (${cause}) pass inches overhead!`,
    });
    return true;
  }

  // AVP (2004): Blooded Yautja Ally intercepts a fatal Xenomorph strike!
  if (
    biomeId === 'avp_pyramid' &&
    bs.avpBloodedByPredator &&
    /xenomorph|queen|grid|facehugger|warrior/i.test(cause) &&
    rng() < 0.48
  ) {
    const allyPred = state.biomeSystemState?.avpPredators?.find(
      (pr) => pr.alive && pr.name === bs.avpBloodedByPredator
    );
    if (allyPred) {
      allyPred.hp = Math.max(15, allyPred.hp - 24);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: victim.location,
        involvedIds: [victim.id],
        text: `YAUTJA BLOOD-ALLY SAVE! ${allyPred.name} leaps through the obsidian gloom with a roaring Combi-Stick, intercepting the lethal Xenomorph strike (${cause}) meant for Blooded ally ${victim.name}!`,
      });
      return true;
    }
  }

  // AVP (2004): Xenomorph Head-Shield absorbs a fatal acid / claw blow once
  if (
    biomeId === 'avp_pyramid' &&
    (bs.avpHasXenoShield || victim.armorId === 'avp_xeno_head_shield') &&
    !/self-destruct|pyramid|chestburster/i.test(cause) &&
    rng() < 0.34
  ) {
    bs.avpHasXenoShield = false;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `XENOMORPH HEAD-SHIELD DEFLECTION! ${victim.name} raises ${p.poss} acid-proof Xenomorph carapace shield just in time to deflect the killing blow (${cause}), shattering the bone ridge in a shower of sparks!`,
    });
    return true;
  }

  return false;
}

// ============================================================================
// ON TRIBUTE KILLED CLEANUP
// ============================================================================
export function onPredatorBiomesTributeKilled(
  state: EngineState,
  victim: TributeState,
  killerId: string | null,
  _cause: string,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  const sys = state.biomeSystemState;
  const bs = victim.biomeState;
  if (!sys || !bs) return;

  if (state.config.arenaThemeId === 'predator_jungle') {
    bs.predMudCamoPhases = 0;
    bs.predHeatSignature = 0;
    // If a killer kills another tribute in Val Verde, their Heat Signature spikes!
    if (killerId && state.tributes[killerId]?.alive) {
      const kBs = ensureTributeBiome(state.tributes[killerId]);
      kBs.predHeatSignature = Math.min(100, (kBs.predHeatSignature ?? 15) + 28);
    }
  }

  if (state.config.arenaThemeId === 'avp_pyramid') {
    bs.avpFacehuggerStage = 0;
    // If victim had a Blooded Yautja ally, release the Predator's ally slot
    if (bs.avpBloodedByPredator && sys.avpPredators) {
      for (const pr of sys.avpPredators) {
        if (pr.allyTributeId === victim.id) pr.allyTributeId = null;
      }
    }
    // If victim stole a Plasmacaster, killer can claim it (inheriting Yautja aggro!)
    if (bs.avpStolePlasmacaster && killerId && state.tributes[killerId]?.alive) {
      const killer = state.tributes[killerId];
      bs.avpStolePlasmacaster = false;
      ensureTributeBiome(killer).avpStolePlasmacaster = true;
      killer.weaponId = 'avp_plasmacaster';
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: killer.location,
        involvedIds: [killer.id, victim.id],
        text: `${killer.name} straps the stolen Yautja Plasmacaster from ${victim.name}’s body onto ${getPronouns(killer).poss} shoulder—drawing the immediate wrath of the Pyramid’s Youngblood Predators!`,
      });
    }
  }
}

// ============================================================================
// UNIQUE BIOME HAZARDS (replaces generic poison berries / tracker jackers)
// ============================================================================
export function runPredatorBiomesUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: {
    kill: (victim: TributeState, cause: string, killerId: string | null) => void;
    injure: (
      victim: TributeState,
      kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
      makeText: (part: string) => string
    ) => void;
    makeEntryId: () => string;
    rng: () => number;
  }
): boolean {
  const biomeId = state.config.arenaThemeId;
  const rng = cb.rng;
  const loc = victim.location;
  const locName = locLabel(state, loc);
  const p = getPronouns(victim);

  if (biomeId === 'predator_jungle') {
    const roll = rng();
    if (roll < 0.36) {
      // Skinned guerrilla bodies / eerie mimicked voice lure
      if (victim.int >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `MIMICKED VOICE LURE: A distorted whisper—“Over here... turn around...”—echoes through ${locName}, but ${victim.name} recognizes the Yautja vocal mimicry and backs away from the kill-zone!`,
        });
      } else {
        victim.insanityPoints = Math.min(victim.insanityThreshold + 10, (victim.insanityPoints ?? 0) + 2);
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `CANOPY TROPHY DISCOVERY: ${victim.name} stumbles beneath skinned guerrilla remains suspended high in ${locName} as an eerie mimicked laugh echoes from the trees, rattling ${p.poss} nerves!`,
        });
      }
      return true;
    }
    if (roll < 0.72) {
      // Guerrilla punji snare / tripwire frag
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `GUERRILLA TRIPWIRE: ${victim.name} spots a taut olive-drab wire strung across ${locName} and disarms the hidden insurgent frag snare intact!`,
        });
      } else {
        cb.injure(
          victim,
          'claw_gash',
          (part) =>
            `GUERRILLA PUNJI SNARE: ${victim.name} triggers a concealed bamboo spike snare in ${locName}, tearing open ${p.poss} ${part}!`
        );
      }
      return true;
    }
    // Scorching plasma ricochet off jungle tree trunk
    if ((victim.biomeState?.predMudCamoPhases ?? 0) > 0) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `THERMAL SCAN EVADED: Shimmering heat-distortion glides past ${locName}, but ${victim.name}’s cold riverbank mud coating renders ${p.obj} completely invisible to the canopy stalker!`,
      });
    } else {
      cb.injure(
        victim,
        'burn',
        (part) =>
          `CANOPY PLASMA GRAZE: A blinding blue Plasmacaster bolt explodes a tree trunk beside ${victim.name} in ${locName}, scorching ${p.poss} ${part} with superheated splinters!`
      );
    }
    return true;
  }

  if (biomeId === 'avp_pyramid') {
    const roll = rng();
    if (roll < 0.36) {
      // Stone pyramid glyph pressure plate / sliding wall near-miss
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `OBSIDIAN TRAP PLATE: A carved stone tile sinks beneath ${victim.name} in ${locName}, but ${p.subj} dives forward before the grinding stone portcullis slams shut!`,
        });
      } else {
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `PYRAMID SLAB PINCH: A sudden obsidian wall-shift in ${locName} clips ${victim.name}’s ${part} as the corridor seals behind ${p.obj}!`
        );
      }
      return true;
    }
    if (roll < 0.7) {
      // Xenomorph acid blood pooling across obsidian flagstones
      if (victim.biomeState?.avpHasXenoShield || victim.armorId === 'avp_xeno_head_shield') {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `ACID BLOOD DRIP BLOCKED: Boiling green Xenomorph blood splashes off an archway in ${locName}, sizzling harmlessly off ${victim.name}’s Acid-Proof Xenomorph Head-Shield!`,
        });
      } else {
        cb.injure(
          victim,
          'burn',
          (part) =>
            `XENOMORPH ACID SPLASH: Corrosive molecular blood from a ceiling skirmish drips onto ${victim.name} in ${locName}, burning through ${p.poss} gear into ${p.poss} ${part}!`
        );
      }
      return true;
    }
    // Subzero Antarctic ice fissure collapse
    if (victim.str >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `GLACIAL CREVASSE SLIP: The ice shelf cracks beneath ${victim.name} in ${locName}, but ${p.subj} drives ${p.poss} gear into the frost wall and hauls back to solid stone!`,
      });
    } else {
      cb.injure(
        victim,
        'hypothermia',
        (part) =>
          `ANTARCTIC FROST-CRACK: Freezing brine and razor ice shards lash ${victim.name}’s ${part} inside ${locName}!`
      );
    }
    return true;
  }

  return false;
}

// ============================================================================
// MAIN PHASE TICK — DISPATCHER
// ============================================================================
export interface PredatorPhaseCallbacks {
  kill: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void;
  makeEntryId: () => string;
  rng: () => number;
}

export function runPredatorBiomesPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: PredatorPhaseCallbacks
): void {
  if (state.config.arenaThemeId === 'predator_jungle') {
    runPredatorJunglePhase(state, living, isNight, dayNumber, logs, cb);
  } else if (state.config.arenaThemeId === 'avp_pyramid') {
    runAvpPyramidPhase(state, living, isNight, dayNumber, logs, cb);
  }
}

// ============================================================================
// 1. VAL VERDE JUNGLE (PREDATOR, 1987) PHASE ENGINE
// ============================================================================
function runPredatorJunglePhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: PredatorPhaseCallbacks
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const rng = cb.rng;
  const rosterN = Object.keys(state.tributes).length;
  const activeLiving = () => living.filter((t) => t.alive);
  const hasAnyMudCamo = activeLiving().some((t) => (t.biomeState?.predMudCamoPhases ?? 0) > 0);
  const isRaining =
    logs.some((l) => l.category === 'weather' && /rain|storm|downpour|monsoon/i.test(l.text)) ||
    (hasAnyMudCamo && rng() < 0.24);

  // 1A. Update Cold Mud Camouflage & Heat Signatures for all living tributes
  for (const t of activeLiving()) {
    const bs = ensureTributeBiome(t);
    // Decay mud camo (rain washes it off faster!)
    if ((bs.predMudCamoPhases ?? 0) > 0) {
      const wash = isRaining ? 2 : 1;
      bs.predMudCamoPhases = Math.max(0, (bs.predMudCamoPhases ?? 0) - wash);
      if (bs.predMudCamoPhases === 0 && isRaining) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'weather',
          locationId: t.location,
          involvedIds: [t.id],
          text: `RAIN WASHES MUD CAMO: Heavy Val Verde downpour strips the cold riverbank mud off ${t.name} in ${locLabel(state, t.location)}—exposing ${getPronouns(t).poss} body heat to infrared sensors again!`,
        });
      }
    }
    // Update Heat Signature based on weapon + kills (unarmed or mud-coated drops heat signature!)
    const baseHeat = !isWorthyArmedPrey(state, t)
      ? 5
      : hasHeavyCommandoWeapon(t)
      ? 58 + Math.min(35, t.kills * 12)
      : 35 + Math.min(30, t.kills * 10);
    if ((bs.predMudCamoPhases ?? 0) > 0) {
      bs.predHeatSignature = 0;
    } else {
      const cur = bs.predHeatSignature ?? 15;
      bs.predHeatSignature = Math.min(100, Math.round(cur * 0.55 + baseHeat * 0.45));
    }
  }

  // 1B. Cold Riverbank Mud Camouflage discovery at Lake (Muddy Waterfall & River Gorge)
  const lakeClean = activeLiving().filter(
    (t) => t.location === 'lake' && (t.biomeState?.predMudCamoPhases ?? 0) === 0
  );
  if (lakeClean.length > 0 && rng() < 0.36) {
    const muddy = pick(lakeClean, rng);
    const bs = ensureTributeBiome(muddy);
    bs.predMudCamoPhases = isRaining ? 2 : 3;
    bs.predHeatSignature = 0;
    const p = getPronouns(muddy);
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      locationId: 'lake',
      involvedIds: [muddy.id],
      text: `COLD MUD CAMOUFLAGE! Realizing the canopy stalker hunts by body heat, ${muddy.name} smears thick icy clay from the Muddy Waterfall & River Gorge across ${p.poss} face and arms—vanishing completely from thermal vision (${bs.predMudCamoPhases} phases)!`,
    });
  }

  // 1C. Guerrilla Trap Crafting (Fallen-Log Ravine / Triple-Canopy)
  const trapBuilders = activeLiving().filter(
    (t) =>
      (t.location === 'field' || t.location === 'forest') &&
      (t.int >= 2 || t.str >= 3) &&
      (sys.predJungleTrapSectors?.[t.location] ?? 0) < 2
  );
  if (trapBuilders.length > 0 && rng() < 0.34) {
    const builder = pick(trapBuilders, rng);
    if (!sys.predJungleTrapSectors) sys.predJungleTrapSectors = {};
    sys.predJungleTrapSectors[builder.location] =
      (sys.predJungleTrapSectors[builder.location] ?? 0) + 1;
    const bs = ensureTributeBiome(builder);
    bs.predTrapsRigged = (bs.predTrapsRigged ?? 0) + 1;
    const trapName = pick(
      ['a massive Counterweight Log Deadfall', 'a Mud-Masked Tripwire Claymore Mine', 'a Spring-Loaded Flame-Tipped Bamboo Snare'],
      rng
    );
    logs.push({
      id: cb.makeEntryId(),
      category: 'supply',
      locationId: builder.location,
      involvedIds: [builder.id],
      text: `GUERRILLA TRAP RIGGED! ${builder.name} camouflages ${trapName} in ${locLabel(state, builder.location)} to unmask and cripple the Jungle Hunter!`,
    });
  }

  // 1D. Green Blood Trail decay
  if ((sys.predHunterGreenBloodPhases ?? 0) > 0) {
    sys.predHunterGreenBloodPhases = Math.max(0, (sys.predHunterGreenBloodPhases ?? 0) - 1);
    if (sys.predHunterGreenBloodPhases === 0 && sys.predHunterAlive && !sys.predHunterUnmasked) {
      sys.predHunterCloaked = true;
    }
  }

  // 1E. THE YAUTJA JUNGLE HUNTER (Roam, Traps, Honor Code, Stalk, Combat, Unmasking & Self-Destruct!)
  if (sys.predHunterAlive) {
    const aliveNow = activeLiving();
    // Target the sector with the highest-Heat ARMED tributes (ignoring mud-coated!)
    let targetLoc: LocationId = pick(['forest', 'field', 'cornucopia', 'lake'], rng);
    let bestHeat = -1;
    for (const loc of ALL_LOCATIONS) {
      const armedHere = aliveNow.filter(
        (t) =>
          t.location === loc &&
          isWorthyArmedPrey(state, t) &&
          (t.biomeState?.predMudCamoPhases ?? 0) === 0
      );
      const locHeat = armedHere.reduce((sum, t) => sum + (t.biomeState?.predHeatSignature ?? 25), 0);
      if (locHeat > bestHeat && armedHere.length > 0) {
        bestHeat = locHeat;
        targetLoc = loc;
      }
    }
    sys.predHunterLocation = targetLoc;

    // Check if the Hunter walked into a rigged Guerrilla Trap!
    const trapsHere = sys.predJungleTrapSectors?.[targetLoc] ?? 0;
    if (trapsHere > 0 && rng() < 0.58) {
      sys.predJungleTrapSectors![targetLoc] = trapsHere - 1;
      sys.predTrapHits = (sys.predTrapHits ?? 0) + 1;
      const trapDmg = 52 + Math.floor(rng() * 34);
      const maxHp = sys.predHunterMaxHp ?? 380;
      const nextHp = Math.max(1, (sys.predHunterHp ?? maxHp) - trapDmg);
      sys.predHunterHp = nextHp;
      sys.predHunterCloaked = false;
      sys.predHunterGreenBloodPhases = 2;
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: targetLoc,
        involvedIds: [],
        text: `GUERRILLA TRAP SPRUNG ON THE HUNTER! A camouflaged Val Verde deadfall slams straight into the cloaked Jungle Hunter in ${locLabel(state, targetLoc)} for ${trapDmg} damage (${nextHp}/${maxHp} HP)—shorting out its optical cloak and splattering glowing neon-green blood across the ferns! (“If it bleeds, we can kill it!”)`,
      });
    }

    // Evaluate targets in targetLoc
    const inSector = activeLiving().filter((t) => t.location === targetLoc);
    const mudHidden = inSector.filter((t) => (t.biomeState?.predMudCamoPhases ?? 0) > 0);
    const isBadBlood = state.config.yautjaHonorCode === 'bad_blood';
    const unarmedOrDowned = isBadBlood
      ? []
      : inSector.filter(
          (t) => !isWorthyArmedPrey(state, t) && (t.biomeState?.predMudCamoPhases ?? 0) === 0
        );
    const worthyArmed = inSector
      .filter(
        (t) =>
          (isBadBlood || isWorthyArmedPrey(state, t)) &&
          (t.biomeState?.predMudCamoPhases ?? 0) === 0
      )
      .sort((a, b) => (b.biomeState?.predHeatSignature ?? 0) - (a.biomeState?.predHeatSignature ?? 0));

    // Honor Code Moment: if unarmed/rock-wielding/gravely-wounded/downed tribute crosses the Hunter's sights, it explicitly spares them!
    if (!isBadBlood && unarmedOrDowned.length > 0 && rng() < 0.62) {
      const spared = pick(unarmedOrDowned, rng);
      sys.predHunterSparedCount = (sys.predHunterSparedCount ?? 0) + 1;
      const sBs = ensureTributeBiome(spared);
      sBs.predSparedByHonor = (sBs.predSparedByHonor ?? 0) + 1;
      const reasonLabel = isTributeDowned(state, spared)
        ? 'downed'
        : spared.criticalInjuries.length >= 2
        ? 'gravely wounded'
        : !spared.weaponId
        ? 'unarmed'
        : 'lightly improvised';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: targetLoc,
        involvedIds: [spared.id],
        text: `YAUTJA HONOR CODE: Three crimson laser dots flicker across ${reasonLabel} ${spared.name} in ${locLabel(state, targetLoc)}—then click off in cold disdain. The Jungle Hunter refuses to claim unworthy prey and leaps back into the canopy!`,
      });
    }

    // Mud Ambush Moment: a mud-camouflaged armed tribute can ambush the Hunter with massive advantage!
    const mudAmbushers = mudHidden.filter((t) => isWorthyArmedPrey(state, t));
    const hunterCombatants = mudAmbushers.length > 0 && rng() < 0.6 ? mudAmbushers : worthyArmed;

    // Toned-down Hunter encounter cap so Val Verde stays thrilling without the Predator dominating the whole cast
    const maxClashes = rosterN >= 64 ? 2 : 1;
    let clashes = 0;
    let gotKillThisPhase = false;

    for (const fighter of hunterCombatants) {
      if (clashes >= maxClashes || gotKillThisPhase || !sys.predHunterAlive || !fighter.alive) break;
      // Don't instantly wipe the final 1 survivor unless self-destruct or final duel
      if (activeLiving().length <= 1) break;
      if (rng() > (isNight ? 0.62 : 0.52)) continue;
      clashes += 1;

      const isMudAmbush = (fighter.biomeState?.predMudCamoPhases ?? 0) > 0;
      const greenBloodRevealed = (sys.predHunterGreenBloodPhases ?? 0) > 0;
      const maxHp = sys.predHunterMaxHp ?? 290;
      const curHp = sys.predHunterHp ?? maxHp;

      // Check for Unmasking Threshold (<= 42% HP)
      if (!sys.predHunterUnmasked && curHp <= maxHp * 0.42) {
        sys.predHunterUnmasked = true;
        sys.predHunterCloaked = false;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: targetLoc,
          involvedIds: [fighter.id],
          text: `THE HUNTER UNMASKS! Cracked and bleeding glowing green ichor, the Jungle Hunter unclasps its bio-mask and shoulder Plasmacaster in ${locLabel(state, targetLoc)}—challenging ${fighter.name} to an honorable hand-to-hand duel!`,
        });
      }

      const tributeAttackScore =
        fighter.str * 0.8 +
        fighter.dex * 0.8 +
        fighter.int * 0.35 +
        (hasHeavyCommandoWeapon(fighter) ? 2.2 : 0.9) +
        (isMudAmbush ? 2.6 : 0) +
        (greenBloodRevealed ? 1.5 : 0) +
        (sys.predHunterUnmasked ? 0.9 : 0) +
        rng() * 3.6;

      const hunterDefense = sys.predHunterCloaked ? 9.1 : sys.predHunterUnmasked ? 7.4 : 7.9;

      if (tributeAttackScore >= hunterDefense) {
        // Tribute wounds the Jungle Hunter!
        const dmg =
          (isMudAmbush ? 56 : hasHeavyCommandoWeapon(fighter) ? 42 : 28) +
          (greenBloodRevealed ? 14 : 0) +
          Math.floor(rng() * 24);
        const nextHp = Math.max(0, curHp - dmg);
        sys.predHunterHp = nextHp;
        sys.predHunterGreenBloodPhases = 2;
        sys.predHunterCloaked = false;

        if (nextHp <= 0) {
          // JUNGLE HUNTER MORTALLY WOUNDED -> TRIGGERS WRIST-GAUNTLET SELF-DESTRUCT!
          sys.predHunterAlive = false;
          sys.predHunterSlayerName = fighter.name;
          sys.predHunterKillMethod = isMudAmbush
            ? 'Cold Mud Ambush'
            : sys.predHunterUnmasked
            ? 'Unmasked Hand-to-Hand Duel'
            : 'Jungle Commando Firepower';
          recordEnemyKill(fighter, 'Yautja Jungle Hunter (Boss)');

          // Salvage Yautja Wristblades or Thermal Bio-Mask!
          const salvageRoll = rng();
          if (salvageRoll < 0.5) {
            fighter.weaponId = 'pred_yautja_wristblades';
          } else {
            fighter.armorId = 'pred_yautja_biomask';
            ensureTributeBiome(fighter).predThermalMaskActive = true;
          }

          // Trigger the iconic Wrist-Gauntlet Mini-Nuke Countdown!
          sys.predSelfDestructPhases = 2;
          sys.predSelfDestructLocation = targetLoc;
          if (dayNumber >= 4 || activeLiving().length <= Math.max(5, Math.ceil(rosterN * 0.25))) {
            sys.predChopperReady = true;
          }

          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: targetLoc,
            involvedIds: [fighter.id],
            text: `JUNGLE HUNTER MORTALLY WOUNDED! ${fighter.name} brings the mighty Yautja Hunter crashing to the jungle floor in ${locLabel(state, targetLoc)} (${sys.predHunterKillMethod}) and claims its ${salvageRoll < 0.5 ? 'Yautja Wristblades' : 'Thermal Bio-Mask'}! Suddenly, the dying alien lets out a chilling mimicked laugh and slams its WRIST-GAUNTLET SELF-DESTRUCT! Glowing red glyphs count down (T-MINUS 2 PHASES) — flee ${locLabel(state, targetLoc)} NOW!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: targetLoc,
            involvedIds: [fighter.id],
            text: `${isMudAmbush ? 'MUD-CAMO AMBUSH!' : 'GREEN BLOOD DRAWN!'} ${fighter.name} catches the Jungle Hunter in ${locLabel(state, targetLoc)} for ${dmg} damage (${nextHp}/${maxHp} HP)—splattering glowing neon-green blood across the leaves and stripping its optical camouflage!`,
          });
        }
      } else {
        // Jungle Hunter counterstrikes / claims a Trophy Skull!
        const surviveScore =
          fighter.dex * 0.9 +
          fighter.str * 0.5 +
          (fighter.armorId ? 1.1 : 0) +
          (isMudAmbush ? 2.4 : 0) +
          rng() * 3.8;
        const killThreshold = sys.predHunterCloaked ? 7.4 : 6.7;

        if (surviveScore < killThreshold && activeLiving().length > 1) {
          gotKillThisPhase = true;
          sys.predHunterTrophySkulls = (sys.predHunterTrophySkulls ?? 0) + 1;
          sys.predHunterKilledNames = [...(sys.predHunterKilledNames ?? []), fighter.name];
          const killMove = sys.predHunterUnmasked
            ? `slams ${fighter.name} into a tree trunk and drives twin Yautja wristblades home in an honorable duel`
            : `locks three crimson laser dots onto ${fighter.name}’s chest and fires a blinding blue Plasmacaster bolt straight through ${getPronouns(fighter).obj}`;
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: targetLoc,
            involvedIds: [fighter.id],
            text: `TROPHY SKULL CLAIMED (#${sys.predHunterTrophySkulls})! In ${locLabel(state, targetLoc)}, the Yautja Jungle Hunter ${killMove}!`,
          });
          cb.kill(
            fighter,
            sys.predHunterUnmasked
              ? 'slain in an honorable duel by the Unmasked Jungle Hunter'
              : 'blasted by the Yautja Jungle Hunter’s Plasmacaster',
            null,
            logs
          );
          if (!fighter.alive) {
            sys.avpPredatorTributeKills = (sys.avpPredatorTributeKills ?? 0) + 1;
          }
        } else {
          // Non-lethal severe slash or plasma burn (routes through canonical critical injury system!)
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: targetLoc,
            involvedIds: [fighter.id],
            text: `YAUTJA GRAZE: ${fighter.name} barely dives clear as the Jungle Hunter’s ${sys.predHunterUnmasked ? 'wristblades' : 'Plasmacaster bolt'} sears ${getPronouns(fighter).poss} flank in ${locLabel(state, targetLoc)}!`,
          });
          applyCriticalInjury(
            state,
            fighter,
            {
              id: cb.makeEntryId(),
              kind: 'wound',
              bodyPart: pick(['left arm', 'right arm', 'stomach'] as const, rng),
              woundType: sys.predHunterUnmasked ? 'wristblade gash' : 'plasma burn',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 3,
              causedByName: 'Yautja Jungle Hunter',
            },
            logs,
            isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`
          );
        }
      }
    }
  }

  // 1F. Wrist-Gauntlet Mini-Nuke Self-Destruct Countdown!
  if (sys.predSelfDestructPhases !== null && sys.predSelfDestructPhases !== undefined && sys.predSelfDestructPhases > 0) {
    sys.predSelfDestructPhases -= 1;
    const blastLoc = sys.predSelfDestructLocation ?? 'forest';
    if (sys.predSelfDestructPhases > 0) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: blastLoc,
        involvedIds: [],
        text: `WRIST-BOMB SELF-DESTRUCT T-MINUS ${sys.predSelfDestructPhases}! High-pitched alien chimes accelerate across ${locLabel(state, blastLoc)}—every tribute in the sector sprints frantically to outrun the blast radius!`,
      });
    } else {
      // DETONATION! Anyone still in blastLoc must pass a high-stakes DEX/sprint check!
      const inBlast = activeLiving().filter((t) => t.location === blastLoc);
      const survivors: TributeState[] = [];
      const doomed: TributeState[] = [];
      for (const t of inBlast) {
        const sprintRoll = t.dex * 1.1 + t.str * 0.4 + rng() * 3.5;
        if (sprintRoll >= 5.8 || activeLiving().length - doomed.length <= 1) {
          t.location = 'cornucopia';
          survivors.push(t);
        } else {
          doomed.push(t);
        }
      }
      if (survivors.length > 0) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          involvedIds: survivors.map((t) => t.id),
          text: `OUTRAN THE MINI-NUKE! ${survivors.map((t) => t.name).join(', ')} ${survivors.length === 1 ? 'dives' : 'dive'} headlong into a muddy trench as the Jungle Hunter’s wrist-bomb vaporizes ${locLabel(state, blastLoc)} in a blinding mushroom cloud—emerging battered at the Chopper LZ!`,
        });
      }
      if (doomed.length > 0) {
        sys.predSelfDestructVictims = [
          ...(sys.predSelfDestructVictims ?? []),
          ...doomed.map((t) => t.name),
        ];
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: blastLoc,
          involvedIds: doomed.map((t) => t.id),
          text: `YAUTJA MINI-NUKE DETONATION! The dying Hunter’s wrist-gauntlet detonates in a colossal crimson-white fireball across ${locLabel(state, blastLoc)}, vaporizing ${doomed.map((t) => t.name).join(', ')}!`,
        });
        for (const t of doomed) {
          cb.kill(t, 'vaporized by the Jungle Hunter’s Wrist-Gauntlet Self-Destruct', null, logs);
        }
      } else if (survivors.length === 0) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: blastLoc,
          involvedIds: [],
          text: `YAUTJA MINI-NUKE DETONATION! A towering mushroom cloud incinerates an empty stretch of ${locLabel(state, blastLoc)}—everyone cleared the blast zone in time!`,
        });
      }
      sys.predSelfDestructPhases = null;
    }
  }

  // 1G. Late-Game "Get to the Choppa!" Extraction Window at Cornucopia (Chopper LZ)
  const lateThreshold = Math.max(3, Math.ceil(rosterN * 0.18));
  const alivePost = activeLiving();
  const minChopperAlive = state.config.requireEscapeToWin ? 1 : 2;
  if (!sys.predChopperReady && dayNumber >= 5 && alivePost.length <= lateThreshold && alivePost.length >= minChopperAlive) {
    sys.predChopperReady = true;
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      locationId: 'cornucopia',
      involvedIds: [],
      text: `“GET TO THE CHOPPA!” Rotor thunder shakes the Val Verde sky as an extraction UH-1 Huey drops crimson smoke flares at the Guerrilla Outpost & Chopper LZ!`,
    });
  }

  const maxExtractions = rosterN >= 48 ? 2 : 1;
  if (sys.predChopperReady && alivePost.length >= minChopperAlive && alivePost.length <= Math.max(5, Math.ceil(rosterN * 0.25))) {
    const extracted = sys.predChopperExtractedIds ?? [];
    const lzRunners = alivePost.filter((t) => t.location === 'cornucopia');
    if (lzRunners.length > 0 && extracted.length < maxExtractions && rng() < (sys.predHunterAlive ? 0.16 : 0.28)) {
      const hero = pick(lzRunners, rng);
      ensureTributeBiome(hero).predChopperExtracted = true;
      sys.predChopperExtractedIds = [...extracted, hero.id];
      hero.alive = false;
      hero.causeOfDeath = 'extracted aboard the Val Verde Huey Chopper';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        involvedIds: [hero.id],
        text: `“GET TO THE CHOPPA!” EXTRACTION! Sprinting out of the burning Val Verde treeline, ${hero.name} leaps onto the skids of the hovering UH-1 Huey and lifts clear of the jungle alive!`,
      });
    }
  }
}

// ============================================================================
// 2. BOUVET ISLAND PYRAMID (ALIEN VS. PREDATOR, 2004) PHASE ENGINE
// ============================================================================
function runAvpPyramidPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: PredatorPhaseCallbacks
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const rng = cb.rng;
  const rosterN = Object.keys(state.tributes).length;
  const activeLiving = () => living.filter((t) => t.alive);
  const predators = sys.avpPredators ?? [];
  const livingPreds = () => predators.filter((pr) => pr.alive);

  // 2A. Awaken the Frozen Queen & Pyramid Hive on Day 2 (or Night 1)
  if (!sys.avpQueenAwakened && (dayNumber >= 2 || isNight)) {
    sys.avpQueenAwakened = true;
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      locationId: 'lake',
      involvedIds: [],
      text: `THE PYRAMID AWAKENS! Thermal heaters flare inside the Sub-Glacial Queen’s Chained Vault—thawing the ancient Xenomorph Queen as stone conveyors rumble upward carrying rows of glistening Ovomorph eggs!`,
    });
  }

  // 2B. Shifting Obsidian Pyramid Walls (Every 2–3 Phases!)
  sys.avpShiftCountdown = (sys.avpShiftCountdown ?? 2) - 1;
  if (sys.avpShiftCountdown <= 0) {
    sys.avpShiftCount = (sys.avpShiftCount ?? 0) + 1;
    sys.avpShiftCountdown = rng() < 0.5 ? 2 : 3;
    const insidePyramid = activeLiving().filter((t) => PYRAMID_INTERIOR.includes(t.location));
    const shiftedNames: string[] = [];
    for (const t of insidePyramid) {
      if (rng() < 0.55) {
        const dest = pick(PYRAMID_INTERIOR.filter((l) => l !== t.location), rng);
        t.location = dest;
        shiftedNames.push(t.name);
      }
    }
    // Also shift roaming Predators & Grid inside the Pyramid!
    for (const pr of livingPreds()) {
      if (PYRAMID_INTERIOR.includes(pr.location)) {
        pr.location = pick(PYRAMID_INTERIOR, rng);
      }
    }
    if (sys.avpGridAlive && sys.avpGridLocation && PYRAMID_INTERIOR.includes(sys.avpGridLocation)) {
      sys.avpGridLocation = pick(PYRAMID_INTERIOR, rng);
    }
    if (shiftedNames.length > 0) {
      const sample = shiftedNames.slice(0, 4).join(', ');
      const extra = shiftedNames.length > 4 ? ` and ${shiftedNames.length - 4} others` : '';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        involvedIds: [],
        text: `PYRAMID SHIFT #${sys.avpShiftCount}! Colossal obsidian walls grind across Bouvet Island’s subterranean labyrinth—splitting paths and sealing ${sample}${extra} into rearranged chambers!`,
      });
    }
  }

  // 2C. Facehugger Incubation Countdown (respects xenoFacehuggerSpeed!)
  const avpFhSpeed = state.config.xenoFacehuggerSpeed ?? 'standard';
  const avpBurstStage = avpFhSpeed === 'fast' ? 1 : avpFhSpeed === 'slow' ? 3 : 2;
  for (const t of activeLiving()) {
    const stage = t.biomeState?.avpFacehuggerStage ?? 0;
    if (stage > 0 && stage < avpBurstStage) {
      t.biomeState!.avpFacehuggerStage = stage + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'medical',
        locationId: t.location,
        involvedIds: [t.id],
        text: `PYRAMID INCUBATION WARNING: ${t.name} doubles over clutching ${getPronouns(t).poss} sternum inside ${locLabel(state, t.location)}—a Xenomorph Chestburster is about to erupt!`,
      });
    } else if (stage >= avpBurstStage && activeLiving().length > 1) {
      t.biomeState!.avpFacehuggerStage = 0;
      sys.avpWarriorsActive = (sys.avpWarriorsActive ?? 0) + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: t.location,
        involvedIds: [t.id],
        text: `CHESTBURSTER ERUPTION! A shrieking Xenomorph Chestburster bursts fatally from ${t.name} inside ${locLabel(state, t.location)} and vanishes into the obsidian ducts—swelling the Pyramid Hive (${sys.avpWarriorsActive} Warriors)!`,
      });
      cb.kill(t, 'killed by a Pyramid Chestburster eruption', null, logs);
      if (!t.alive) {
        sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
      }
    }
  }

  // 2D. Sacrificial Chamber Plasmacaster Sarcophagus (Tributes race Youngbloods to steal or reclaim!)
  if ((sys.avpSarcophagusCasters ?? 0) > 0) {
    // Tributes at the Sacrificial Chamber get a genuine early chance to raid a Plasmacaster before Youngbloods lock them all down!
    const thieves = activeLiving().filter(
      (t) =>
        t.location === 'cornucopia' &&
        !t.biomeState?.avpStolePlasmacaster &&
        !t.biomeState?.avpBloodedByPredator
    );
    if (thieves.length > 0 && rng() < 0.46) {
      const thief = pick(thieves, rng);
      sys.avpSarcophagusCasters = Math.max(0, (sys.avpSarcophagusCasters ?? 1) - 1);
      ensureTributeBiome(thief).avpStolePlasmacaster = true;
      thief.weaponId = 'avp_plasmacaster';
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        involvedIds: [thief.id],
        text: `SACRIFICIAL SARCOPHAGUS RAIDED! ${thief.name} pries a glowing Yautja Plasmacaster straight from the Blooding Altar—unleashing an ancient trap seal and making ${getPronouns(thief).obj} the #1 target of the Youngblood Predators!`,
      });
    }
    if ((sys.avpSarcophagusCasters ?? 0) > 0) {
      const unarmedPredHere = livingPreds().find(
        (pr) => !pr.hasPlasmacaster && pr.location === 'cornucopia'
      );
      if (unarmedPredHere) {
        unarmedPredHere.hasPlasmacaster = true;
        sys.avpSarcophagusCasters = Math.max(0, (sys.avpSarcophagusCasters ?? 1) - 1);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          involvedIds: [],
          text: `PLASMACASTER RECLAIMED! Youngblood Predator ${unarmedPredHere.name} reaches the Sacrificial Chamber sarcophagus and locks a shoulder Plasmacaster onto its armor (${sys.avpSarcophagusCasters} left in altar)!`,
        });
      }
    }
  }

  // 2E. Move Youngblood Predators, Grid, and Xenomorph Warriors
  const thievesAlive = activeLiving().filter((t) => t.biomeState?.avpStolePlasmacaster);
  for (const pr of livingPreds()) {
    // If allied with a living Blooded tribute, shadow their sector!
    const ally = pr.allyTributeId ? state.tributes[pr.allyTributeId] : null;
    if (ally && ally.alive) {
      pr.location = ally.location;
    } else if (!pr.hasPlasmacaster && (sys.avpSarcophagusCasters ?? 0) > 0 && rng() < 0.48) {
      pr.location = 'cornucopia';
    } else if (thievesAlive.length > 0 && rng() < 0.45) {
      pr.location = pick(thievesAlive, rng).location;
    } else if (sys.avpQueenUnchained && sys.avpQueenAlive && rng() < 0.6) {
      pr.location = sys.avpQueenLocation ?? 'field';
    } else {
      pr.location = pick(ALL_LOCATIONS, rng);
    }
  }

  if (sys.avpGridAlive) {
    // Grid specifically hunts Youngblood Predators!
    const alivePreds = livingPreds();
    if (alivePreds.length > 0 && rng() < 0.62) {
      sys.avpGridLocation = pick(alivePreds, rng).location;
    } else {
      sys.avpGridLocation = pick(PYRAMID_INTERIOR, rng);
    }
  }

  if ((sys.avpWarriorsActive ?? 0) > 0) {
    sys.avpWarriorLocation = sys.avpQueenUnchained
      ? pick(['field', 'forest', 'cornucopia'], rng)
      : pick(ALL_LOCATIONS, rng);
  }

  // 2F. TRUE THREE-WAY FACTION CLASHES: Youngblood Predators vs. Grid & Outnumbering Xenomorph Warriors!
  // Individual Predators overpower single Xenomorphs, but the Xenomorph Hive outnumbers them and can swarm & slay Predators!
  let gridClashedThisPhase = false;
  for (const pr of livingPreds()) {
    // Clash vs Grid!
    if (!gridClashedThisPhase && sys.avpGridAlive && sys.avpGridLocation === pr.location && rng() < 0.78) {
      gridClashedThisPhase = true;
      sys.avpThreeWayClashes = (sys.avpThreeWayClashes ?? 0) + 1;
      sys.avpTotalClashes = (sys.avpTotalClashes ?? 0) + 1;
      const predPower = (pr.hasPlasmacaster ? 3.8 : 2.1) + (pr.blooded ? 1.8 : 0) + rng() * 5.0;
      const gridPower = 4.4 + rng() * 5.0;
      const witnesses = activeLiving().filter((t) => t.location === pr.location);

      if (predPower >= gridPower) {
        const dmg = (pr.hasPlasmacaster ? 72 : 48) + Math.floor(rng() * 32);
        sys.avpGridHp = Math.max(0, (sys.avpGridHp ?? 150) - dmg);
        if (sys.avpGridHp <= 0) {
          sys.avpGridAlive = false;
          sys.avpGridSlayerName = pr.name;
          pr.xenoKills += 1;
          sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + 1;
          if (!pr.blooded) {
            pr.blooded = true;
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: pr.location,
              involvedIds: witnesses.slice(0, 2).map((t) => t.id),
              text: `THREE-WAY CLASH — ${pr.name.toUpperCase()} SLAYS GRID & BECOMES BLOODED! Inside ${locLabel(state, pr.location)}, Youngblood ${pr.name} impales alpha Warrior Grid on a Combi-Stick and sears the Yautja Blooding Mark across its own bio-mask with sizzling green acid!`,
            });
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: pr.location,
              involvedIds: witnesses.slice(0, 2).map((t) => t.id),
              text: `THREE-WAY CLASH! Blooded Predator ${pr.name} finishes alpha Xenomorph Grid in a blinding blast of green acid inside ${locLabel(state, pr.location)}!`,
            });
          }
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: pr.location,
            involvedIds: witnesses.slice(0, 2).map((t) => t.id),
            text: `PREDATOR VS. ALIEN CLASH! ${pr.name} clashes violently with net-scarred alpha Warrior Grid in ${locLabel(state, pr.location)}, driving Grid back (${sys.avpGridHp}/${sys.avpGridMaxHp} HP) in a shower of sparks and acid!`,
          });
        }
      } else {
        const dmg = 58 + Math.floor(rng() * 44);
        pr.hp = Math.max(0, pr.hp - dmg);
        if (pr.hp <= 0) {
          pr.alive = false;
          pr.slayerName = 'Grid (Alpha Xenomorph)';
          sys.avpGridKills = (sys.avpGridKills ?? 0) + 1;
          sys.avpGridPredatorKills = (sys.avpGridPredatorKills ?? 0) + 1;
          sys.avpXenoPredatorKills = (sys.avpXenoPredatorKills ?? 0) + 1;
          sys.avpPredatorsSlainByXenos = [...(sys.avpPredatorsSlainByXenos ?? []), `Youngblood ${pr.name} (by Grid)`];
          sys.avpGridKilledNames = [...(sys.avpGridKilledNames ?? []), `Youngblood ${pr.name}`];
          const scavenger = witnesses.length > 0 ? pick(witnesses, rng) : null;
          let lootNote = '';
          if (scavenger && scavenger.alive) {
            const lootId = pr.hasPlasmacaster ? 'avp_plasmacaster' : pick(['avp_combistick', 'avp_shuriken'], rng);
            scavenger.weaponId = lootId;
            lootNote = ` ${scavenger.name} slips through the smoke and scavenges ${pr.name}’s fallen Yautja gear!`;
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: pr.location,
            involvedIds: scavenger ? [scavenger.id] : [],
            text: `GRID SLAYS YOUNGBLOOD ${pr.name.toUpperCase()}! Net-scarred alpha Warrior Grid slices free of a razor net and drives its inner jaw straight through ${pr.name}’s bio-mask in ${locLabel(state, pr.location)}!${lootNote}`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: pr.location,
            involvedIds: witnesses.slice(0, 2).map((t) => t.id),
            text: `PREDATOR VS. ALIEN CLASH! Alpha Warrior Grid ambushes ${pr.name} in ${locLabel(state, pr.location)}, slashing ${pr.name} for ${dmg} damage (${pr.hp}/${pr.maxHp} HP) before leaping into the dark rafters!`,
          });
        }
      }
      continue;
    }

    // Clash vs Outnumbering Xenomorph Warrior Pack! (Same sector OR drawn into adjacent obsidian halls)
    const warriorsHere = sys.avpWarriorLocation === pr.location;
    const swarmAmbush = !warriorsHere && (sys.avpWarriorsActive ?? 0) >= 6 && rng() < 0.28;
    if ((sys.avpWarriorsActive ?? 0) > 0 && ((warriorsHere && rng() < 0.78) || swarmAmbush)) {
      sys.avpThreeWayClashes = (sys.avpThreeWayClashes ?? 0) + 1;
      sys.avpTotalClashes = (sys.avpTotalClashes ?? 0) + 1;
      const curWarriors = sys.avpWarriorsActive ?? 1;
      // Individual Predator is stronger than individual Xenos -> routinely slays 1-3 Warriors per clash!
      const maxKill = pr.hasPlasmacaster ? 3 : 2;
      const slain = Math.min(curWarriors, 1 + Math.floor(rng() * maxKill));
      sys.avpWarriorsActive = Math.max(0, curWarriors - slain);
      sys.avpWarriorsSlain = (sys.avpWarriorsSlain ?? 0) + slain;
      pr.xenoKills += slain;
      sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + slain;

      // Because Xenomorphs OUTNUMBER the Predators, pack encirclement & pressurized acid blood can wound AND kill a Predator!
      const packSizeBonus = curWarriors >= 10 ? 28 : curWarriors >= 5 ? 16 : 6;
      const swarmDmg = 20 + packSizeBonus + Math.floor(rng() * 34) - (pr.blooded ? 6 : 0);
      pr.hp = Math.max(0, pr.hp - Math.max(12, swarmDmg));

      if (pr.hp <= 0) {
        pr.alive = false;
        pr.slayerName = 'Pyramid Xenomorph Swarm';
        sys.avpXenoPredatorKills = (sys.avpXenoPredatorKills ?? 0) + 1;
        sys.avpPredatorsSlainByXenos = [...(sys.avpPredatorsSlainByXenos ?? []), `Youngblood ${pr.name} (by Warrior Swarm)`];
        const witnesses = activeLiving().filter((t) => t.location === pr.location);
        const scavenger = witnesses.length > 0 ? pick(witnesses, rng) : null;
        let lootNote = '';
        if (scavenger && scavenger.alive) {
          scavenger.weaponId = pr.hasPlasmacaster ? 'avp_plasmacaster' : pick(['avp_combistick', 'avp_shuriken'], rng);
          lootNote = ` ${scavenger.name} grabs ${pr.name}’s dropped Yautja weapon from the smoking acid pool!`;
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: pr.location,
          involvedIds: scavenger ? [scavenger.id] : [],
          text: `XENOMORPH SWARM OVERWHELMS ${pr.name.toUpperCase()}! Though Youngblood ${pr.name} cuts down ${slain} Xenomorph Warrior${slain > 1 ? 's' : ''} in ${locLabel(state, pr.location)}, the outnumbering Hive pack swarms over ${pr.name} in boiling acid blood and drags the fallen Yautja down!${lootNote}`,
        });
      } else {
        const newlyBlooded = !pr.blooded;
        if (newlyBlooded) pr.blooded = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: pr.location,
          involvedIds: [],
          text: newlyBlooded
            ? `BLOODING RITUAL COMPLETE! Youngblood ${pr.name} cuts down ${slain} Xenomorph Warrior${slain > 1 ? 's' : ''} in ${locLabel(state, pr.location)} (${pr.hp}/${pr.maxHp} HP left) and burns the Yautja Clan mark onto its forehead—becoming a Blooded Hunter!`
            : `PREDATOR VS. XENOMORPH CLASH! ${pr.name} slays ${slain} Xenomorph Warrior${slain > 1 ? 's' : ''} in ${locLabel(state, pr.location)} while taking acid-slash wounds (${pr.hp}/${pr.maxHp} HP · ${sys.avpWarriorsActive} Warriors left)!`,
        });
      }
    }
  }

  // Replenish Pyramid Xenomorph Warriors while Queen is alive so Xenos keep outnumbering Predators
  if (sys.avpQueenAlive && (sys.avpWarriorsActive ?? 0) < Math.max(7, Math.round(rosterN * 0.36)) && rng() < 0.55) {
    sys.avpWarriorsActive = (sys.avpWarriorsActive ?? 0) + 2 + Math.floor(activeLiving().length / 28);
  }

  // 2F-b. If Grid didn't clash with a Predator this phase, tributes in Grid's sector can directly engage & slay Grid!
  if (!gridClashedThisPhase && sys.avpGridAlive && sys.avpGridLocation) {
    const gLoc = sys.avpGridLocation;
    const humansAtGrid = activeLiving().filter((t) => t.location === gLoc);
    if (humansAtGrid.length > 0 && rng() < 0.52 && activeLiving().length > 1) {
      const challenger = pick(humansAtGrid, rng);
      const score =
        challenger.str * 0.78 +
        challenger.dex * 0.82 +
        (hasAvpHeavyWeapon(challenger) ? 2.3 : challenger.weaponId ? 0.9 : 0) +
        (challenger.biomeState?.avpBloodedByPredator ? 1.4 : 0) +
        rng() * 3.7;
      if (score >= 8.2) {
        const dmg = (hasAvpHeavyWeapon(challenger) ? 62 : 40) + Math.floor(rng() * 28);
        sys.avpGridHp = Math.max(0, (sys.avpGridHp ?? 150) - dmg);
        if (sys.avpGridHp <= 0) {
          sys.avpGridAlive = false;
          sys.avpGridSlayerName = challenger.name;
          ensureTributeBiome(challenger).avpXenoKills = (challenger.biomeState?.avpXenoKills ?? 0) + 1;
          recordEnemyKill(challenger, 'Grid (Alpha Xenomorph Boss)');
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: gLoc,
            involvedIds: [challenger.id],
            text: `ALPHA XENOMORPH GRID SLAIN! ${challenger.name} stands firm inside ${locLabel(state, gLoc)} and brings down the net-scarred alpha Xenomorph Grid in a blinding spray of molecular acid!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: gLoc,
            involvedIds: [challenger.id],
            text: `GRID SKIRMISH: ${challenger.name} blasts alpha Xenomorph Grid for ${dmg} damage (${sys.avpGridHp}/${sys.avpGridMaxHp} HP) in ${locLabel(state, gLoc)} before Grid hisses back into the ceiling carvings!`,
          });
        }
      } else {
        sys.avpGridKills = (sys.avpGridKills ?? 0) + 1;
        sys.avpGridKilledNames = [...(sys.avpGridKilledNames ?? []), challenger.name];
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: gLoc,
          involvedIds: [challenger.id],
          text: `AMBUSHED BY GRID! Net-scarred alpha Warrior Grid lunges silently out of the obsidian shadows in ${locLabel(state, gLoc)} and impales ${challenger.name}!`,
        });
        cb.kill(challenger, 'ambushed and killed by alpha Xenomorph Grid', null, logs);
        if (!challenger.alive) {
          sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
        }
      }
    }
  }

  // 2G. Tributes Fight Xenomorph Warriors (Scales across sectors at higher tribute counts; can earn Human–Yautja Truce!)
  if ((sys.avpWarriorsActive ?? 0) > 0 && activeLiving().length > 1) {
    const aliveNowCount = activeLiving().length;
    const warriorWaves = Math.min(
      sys.avpWarriorsActive ?? 0,
      (aliveNowCount >= 56 ? 3 : aliveNowCount >= 32 ? 2 : 1) + (isNight && aliveNowCount >= 16 ? 1 : 0)
    );
    const foughtWarriorIds = new Set<string>();
    for (let w = 0; w < warriorWaves; w++) {
      if ((sys.avpWarriorsActive ?? 0) <= 0 || activeLiving().length <= 1) break;
      const wLoc = w === 0 ? (sys.avpWarriorLocation ?? 'lake') : pick(ALL_LOCATIONS, rng);
      const primaryHumans = activeLiving().filter((t) => t.location === wLoc && !foughtWarriorIds.has(t.id));
      const fallbackHumans = activeLiving().filter((t) => !foughtWarriorIds.has(t.id));
      const humansAtW = primaryHumans.length > 0 ? primaryHumans : fallbackHumans;
      if (humansAtW.length === 0 || rng() >= (isNight ? 0.78 : 0.68)) continue;

      const fighter = pick(humansAtW, rng);
      foughtWarriorIds.add(fighter.id);
      const fightLoc = fighter.location;
      const fightScore =
        fighter.str * 0.78 +
        fighter.dex * 0.78 +
        (hasAvpHeavyWeapon(fighter) ? 2.1 : fighter.weaponId ? 0.95 : 0) +
        (fighter.biomeState?.avpBloodedByPredator ? 1.5 : 0) +
        rng() * 3.6;

      if (fightScore >= 7.55) {
        sys.avpWarriorsActive = Math.max(0, (sys.avpWarriorsActive ?? 1) - 1);
        sys.avpWarriorsSlain = (sys.avpWarriorsSlain ?? 0) + 1;
        const bs = ensureTributeBiome(fighter);
        bs.avpXenoKills = (bs.avpXenoKills ?? 0) + 1;
        recordEnemyKill(fighter, 'Xenomorph Warrior');

        // HUMAN-PREDATOR TRUCE ("The Enemy of My Enemy")!
        const unalliedPred = livingPreds().find(
          (pr) => !pr.allyTributeId && !fighter.biomeState?.avpStolePlasmacaster
        );
        if (unalliedPred && !bs.avpBloodedByPredator && rng() < 0.48) {
          unalliedPred.allyTributeId = fighter.id;
          unalliedPred.blooded = true;
          bs.avpBloodedByPredator = unalliedPred.name;
          bs.avpHasXenoShield = true;
          fighter.armorId = 'avp_xeno_head_shield';
          fighter.weaponId = 'avp_xeno_tail_spear';
          sys.avpHumanYautjaTruces = (sys.avpHumanYautjaTruces ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'social',
            locationId: fightLoc,
            involvedIds: [fighter.id],
            text: `“THE ENEMY OF MY ENEMY!” Watching ${fighter.name} slay a Xenomorph Warrior in ${locLabel(state, fightLoc)}, Youngblood ${unalliedPred.name} steps out of the shadows, carves an Acid-Proof Xenomorph Head-Shield & Tail-Spear for ${fighter.name}, and marks ${getPronouns(fighter).poss} cheek with the Yautja Blooding Glyph—forging a temporary Human–Predator Alliance!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: fightLoc,
            involvedIds: [fighter.id],
            text: `XENOMORPH WARRIOR SLAIN! ${fighter.name} cuts down a lunging Pyramid Xenomorph Warrior in ${locLabel(state, fightLoc)} (${sys.avpWarriorsActive} Warriors remaining)!`,
          });
        }
      } else if (rng() < 0.22 && (fighter.biomeState?.avpFacehuggerStage ?? 0) === 0) {
        ensureTributeBiome(fighter).avpFacehuggerStage = 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: fightLoc,
          involvedIds: [fighter.id],
          text: `FACEHUGGER LATCH! During a chaotic skirmish in ${locLabel(state, fightLoc)}, a pyramid Facehugger coils around ${fighter.name}’s face—implanting a Xenomorph embryo before detaching!`,
        });
      } else if (activeLiving().length > 1) {
        sys.avpWarriorKills = (sys.avpWarriorKills ?? 0) + 1;
        sys.avpWarriorKilledNames = [...(sys.avpWarriorKilledNames ?? []), fighter.name];
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: fightLoc,
          involvedIds: [fighter.id],
          text: `OVERWHELMED BY THE HIVE! Xenomorph Warriors drop off the obsidian pillars in ${locLabel(state, fightLoc)} and tear ${fighter.name} apart!`,
        });
        cb.kill(fighter, 'killed by Pyramid Xenomorph Warriors', null, logs);
        if (!fighter.alive) {
          sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
        }
      }
    }
  }

  // 2H. Youngblood Predators Hunt Unallied Armed Tributes (Toned down & balanced against Hive kill output!)
  let predSkirmishes = 0;
  const aliveForPred = activeLiving().length;
  const maxPredSkirmishes = aliveForPred >= 52 ? 3 : aliveForPred >= 28 ? 2 : 1;
  for (const pr of livingPreds()) {
    if (predSkirmishes >= maxPredSkirmishes) break;
    if (activeLiving().length <= 1) break;
    const isBadBlood = state.config.yautjaHonorCode === 'bad_blood';
    const validPrey = activeLiving().filter(
      (t) =>
        t.location === pr.location &&
        (isBadBlood || isWorthyArmedPrey(state, t)) &&
        !t.biomeState?.avpBloodedByPredator
    );
    if (validPrey.length === 0 || rng() > 0.48) continue;
    // Prioritize Plasmacaster thieves!
    const target = validPrey.find((t) => t.biomeState?.avpStolePlasmacaster) ?? pick(validPrey, rng);
    predSkirmishes += 1;

    const humanScore =
      target.str * 0.8 +
      target.dex * 0.85 +
      (hasAvpHeavyWeapon(target) ? 2.4 : 1.0) +
      rng() * 3.8;
    const predThreshold = (pr.hasPlasmacaster ? 7.3 : 6.3) + (pr.blooded ? 0.45 : 0);

    if (humanScore >= predThreshold) {
      const dmg = (hasAvpHeavyWeapon(target) ? 58 : 38) + Math.floor(rng() * 28);
      pr.hp = Math.max(0, pr.hp - dmg);
      if (pr.hp <= 0) {
        pr.alive = false;
        pr.slayerName = target.name;
        const tBs = ensureTributeBiome(target);
        tBs.avpPredatorKills = (tBs.avpPredatorKills ?? 0) + 1;
        recordEnemyKill(target, `Yautja Predator (${pr.name})`);
        target.weaponId = pr.hasPlasmacaster ? 'avp_plasmacaster' : 'avp_combistick';
        target.armorId = 'avp_yautja_mesh';
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: pr.location,
          involvedIds: [target.id],
          text: `YOUNGBLOOD PREDATOR SLAIN! ${target.name} outmaneuvers and kills Youngblood ${pr.name} in ${locLabel(state, pr.location)}, claiming ${pr.name}’s Yautja Clan Mesh Armor and ${pr.hasPlasmacaster ? 'Plasmacaster' : 'Combi-Stick'}!`,
        });
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: pr.location,
          involvedIds: [target.id],
          text: `YAUTJA SKIRMISH: ${target.name} wounds Youngblood ${pr.name} for ${dmg} damage (${pr.hp}/${pr.maxHp} HP) in ${locLabel(state, pr.location)} before the Hunter leaps back onto a high frieze!`,
        });
      }
    } else if (rng() < 0.28) {
      // Non-lethal graze / near-miss so Predators don't auto-delete every target they touch
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: pr.location,
        involvedIds: [target.id],
        text: `YAUTJA CLOSE CALL: Youngblood ${pr.name} lunges from the rafters in ${locLabel(state, pr.location)}, grazing ${target.name}’s shoulder before ${target.name} dives behind a fallen obsidian pillar!`,
      });
    } else if (activeLiving().length > 1) {
      pr.tributeKills += 1;
      pr.killedNames = [...pr.killedNames, target.name];
      const weaponDesc = pr.hasPlasmacaster
        ? 'a blinding shoulder Plasmacaster bolt'
        : 'a razor telescoping Combi-Stick';
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: pr.location,
        involvedIds: [target.id],
        text: `YAUTJA BLOODING KILL! Youngblood ${pr.name} hunts down ${target.name} in ${locLabel(state, pr.location)} with ${weaponDesc}!`,
      });
      cb.kill(target, `slain by Youngblood Predator ${pr.name} in the Bouvet Pyramid`, null, logs);
      if (!target.alive) {
        sys.avpPredatorTributeKills = (sys.avpPredatorTributeKills ?? 0) + 1;
      }
    }
  }

  // 2I. THE CHAINED -> UNCHAINED XENOMORPH QUEEN & SURFACE CLIMAX!
  if (sys.avpQueenAwakened && sys.avpQueenAlive) {
    // Check if Queen breaks her chains and storms the Frozen Whaling Station Surface ('field')!
    const queenMaxHp = sys.avpQueenMaxHp ?? 350;
    const queenHp = sys.avpQueenHp ?? queenMaxHp;
    if (!sys.avpQueenUnchained && (dayNumber >= 4 || queenHp <= queenMaxHp * 0.65 || activeLiving().length <= Math.max(4, Math.ceil(rosterN * 0.25)))) {
      sys.avpQueenUnchained = true;
      sys.avpQueenLocation = 'field';
      const armNuke = (sys.avpSelfDestructPhases === null || sys.avpSelfDestructPhases === undefined) && (livingPreds().length <= 1 || rng() < 0.68);
      if (armNuke) {
        sys.avpSelfDestructPhases = 3;
      }
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'field',
        involvedIds: [],
        text: `THE QUEEN BREAKS HER CHAINS! Screaming through acid smoke, the 16-foot Bouvet Xenomorph Queen shatters her ancient restraints and climbs straight up the 2,000-foot ice shaft onto the Frozen Whaling Station Surface!${armNuke ? ' Below in the Sacrificial Chamber, a Yautja Wrist-Bomb arms (T-MINUS 3 PHASES)—escape to the Surface NOW!' : ''}`,
      });
    }

    const qLoc = sys.avpQueenLocation ?? 'lake';
    // Blooded Predators + Tributes at qLoc fight the Queen!
    const predAttackers = livingPreds().filter((pr) => pr.location === qLoc);
    const humanAttackers = activeLiving().filter((t) => t.location === qLoc);

    if ((predAttackers.length > 0 || humanAttackers.length > 0) && rng() < 0.72) {
      const leadHuman =
        humanAttackers.find((t) => Boolean(t.biomeState?.avpBloodedByPredator)) ??
        (humanAttackers.length > 0 ? pick(humanAttackers, rng) : null);
      const leadPred = predAttackers.length > 0 ? predAttackers[0] : null;
      const combinedDmg =
        (leadHuman ? (hasAvpHeavyWeapon(leadHuman) || leadHuman.biomeState?.avpBloodedByPredator ? 52 : 30) : 0) +
        (leadPred ? (leadPred.hasPlasmacaster ? 62 : 42) : 0) +
        Math.floor(rng() * 34);

      const nextHp = Math.max(0, (sys.avpQueenHp ?? queenMaxHp) - combinedDmg);
      sys.avpQueenHp = nextHp;

      if (nextHp <= 0) {
        sys.avpQueenAlive = false;
        const slayer = leadHuman ? leadHuman.name : leadPred?.name ?? 'Bouvet Survivors';
        sys.avpQueenSlayerName = slayer;
        if (leadPred) {
          leadPred.xenoKills += 1;
          sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + 1;
          sys.avpTotalClashes = (sys.avpTotalClashes ?? 0) + 1;
        }
        if (leadHuman) {
          ensureTributeBiome(leadHuman).avpXenoKills = (leadHuman.biomeState?.avpXenoKills ?? 0) + 1;
          recordEnemyKill(leadHuman, 'Xenomorph Queen (Boss)');
          if (leadHuman.biomeState?.avpBloodedByPredator) {
            leadHuman.biomeState.avpElderHonored = true;
            sys.avpElderHonorWinnerName = leadHuman.name;
          }
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: qLoc,
          involvedIds: leadHuman ? [leadHuman.id] : [],
          text:
            leadHuman && leadPred
              ? `BOUVET XENOMORPH QUEEN SLAIN! Fighting side by side in ${locLabel(state, qLoc)}, Blooded warrior ${leadHuman.name} and Predator ${leadPred.name} chain the roaring Queen to a rusted Antarctic water-tower and drag the 16-foot Matriarch screaming into the freezing abyss!${leadHuman.biomeState?.avpElderHonored ? ' Overhead, a Yautja Elder Mothership decloaks in silent honor!' : ''}`
              : `BOUVET XENOMORPH QUEEN SLAIN! ${slayer} brings the colossal Xenomorph Queen crashing down across the frost-rimed wreckage of ${locLabel(state, qLoc)}!`,
        });
      } else {
        // Queen counterattacks!
        if (leadPred && rng() < 0.48) {
          sys.avpTotalClashes = (sys.avpTotalClashes ?? 0) + 1;
          const qDmg = 68 + Math.floor(rng() * 48);
          leadPred.hp = Math.max(0, leadPred.hp - qDmg);
          if (leadPred.hp <= 0) {
            leadPred.alive = false;
            leadPred.slayerName = 'The Bouvet Xenomorph Queen';
            sys.avpQueenKills = (sys.avpQueenKills ?? 0) + 1;
            sys.avpXenoPredatorKills = (sys.avpXenoPredatorKills ?? 0) + 1;
            sys.avpPredatorsSlainByXenos = [...(sys.avpPredatorsSlainByXenos ?? []), `Youngblood ${leadPred.name} (by Queen)`];
            sys.avpQueenKilledNames = [...(sys.avpQueenKilledNames ?? []), `Youngblood ${leadPred.name}`];
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: leadHuman ? [leadHuman.id] : [],
              text: `QUEEN IMPALES YOUNGBLOOD ${leadPred.name.toUpperCase()}! The towering Xenomorph Queen drives her barbed tail straight through ${leadPred.name} in ${locLabel(state, qLoc)} (${nextHp}/${queenMaxHp} HP remaining)!`,
            });
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: leadHuman ? [leadHuman.id] : [],
              text: `CLASH WITH THE QUEEN! ${leadPred.name}${leadHuman ? ` and ${leadHuman.name}` : ''} blast the Xenomorph Queen for ${combinedDmg} damage (${nextHp}/${queenMaxHp} HP) in ${locLabel(state, qLoc)} before leaping clear of her whipping tail!`,
            });
          }
        } else if (leadHuman && activeLiving().length > 1) {
          const evadeScore =
            leadHuman.dex * 0.9 +
            (leadHuman.biomeState?.avpBloodedByPredator ? 1.6 : 0) +
            (leadHuman.biomeState?.avpHasXenoShield ? 1.1 : 0) +
            rng() * 3.5;
          if (evadeScore < 7.8) {
            sys.avpQueenKills = (sys.avpQueenKills ?? 0) + 1;
            sys.avpQueenKilledNames = [...(sys.avpQueenKilledNames ?? []), leadHuman.name];
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: [leadHuman.id],
              text: `QUEEN’S WRATH! ${leadHuman.name} wounds the Xenomorph Queen (${nextHp}/${queenMaxHp} HP) in ${locLabel(state, qLoc)}, but the 16-foot Matriarch whips her barbed tail straight through ${leadHuman.name}!`,
            });
            cb.kill(leadHuman, 'impaled by the Bouvet Island Xenomorph Queen', null, logs);
            if (!leadHuman.alive) {
              sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
            }
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: [leadHuman.id],
              text: `STANDOFF WITH THE QUEEN! ${leadHuman.name} inflicts ${combinedDmg} damage on the shrieking Xenomorph Queen (${nextHp}/${queenMaxHp} HP) in ${locLabel(state, qLoc)} and rolls clear of her snapping jaws!`,
            });
          }
        }
      }
    }
  }

  // 2J. Subterranean Pyramid Self-Destruct Countdown (Forces escape to Surface 'field'!)
  if (sys.avpSelfDestructPhases !== null && sys.avpSelfDestructPhases !== undefined && sys.avpSelfDestructPhases > 0) {
    sys.avpSelfDestructPhases -= 1;
    // Survivors inside the Pyramid actively race up the ice tunnel toward 'field'!
    for (const t of activeLiving()) {
      if (PYRAMID_INTERIOR.includes(t.location) && rng() < 0.55) {
        t.location = 'field';
      }
    }
    if (sys.avpSelfDestructPhases > 0) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        involvedIds: [],
        text: `PYRAMID SELF-DESTRUCT T-MINUS ${sys.avpSelfDestructPhases}! Blue Yautja plasma light floods the subterranean chambers—climb the ice tunnel to the Frozen Whaling Station Surface!`,
      });
    } else {
      const trapped = activeLiving().filter((t) => PYRAMID_INTERIOR.includes(t.location));
      // Keep at least 1 alive if everyone was trapped so the surface battle can finish or properly conclude
      const doomed = trapped.filter((t) => {
        const climbRoll = t.dex * 0.9 + t.str * 0.5 + rng() * 3.5;
        if (climbRoll >= 5.5) {
          t.location = 'field';
          return false;
        }
        return true;
      });
      if (doomed.length > 0) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          involvedIds: doomed.map((t) => t.id),
          text: `BOUVET PYRAMID IMPLOSION! The Yautja wrist-bomb detonates 2,000 feet below the ice—vaporizing the subterranean Hive and consuming ${doomed.map((t) => t.name).join(', ')}!`,
        });
        for (const t of doomed) {
          cb.kill(t, 'vaporized in the Bouvet Pyramid Yautja Self-Destruct', null, logs);
        }
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'field',
          involvedIds: [],
          text: `BOUVET PYRAMID IMPLOSION! A geyser of blue plasma erupts out of the ice shaft behind the escaping survivors—collapsing the subterranean pyramid forever!`,
        });
      }
      sys.avpWarriorsActive = 0;
      sys.avpGridAlive = false;
      sys.avpSelfDestructPhases = null;
    }
  }
}

// ============================================================================
// MAP OVERLAYS (Clickable Boss/Faction Entities + Sector Badges)
// ============================================================================
export function buildPredatorBiomesMapOverlay(
  state: EngineState,
  buildBossCard: (
    name: string,
    loc: LocationId,
    fallback: { id: string; colorHex: string; detail?: string; icon?: BiomeMapEntity['icon'] }
  ) => BossEntitySnapshot
): BiomeMapOverlayState {
  const biomeId = state.config.arenaThemeId;
  const sys = state.biomeSystemState ?? {};
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<
    Record<LocationId, { badges: Array<{ label: string; tone: 'info' | 'warn' | 'danger' | 'magic' }> }>
  > = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'info' | 'warn' | 'danger' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (biomeId === 'predator_jungle') {
    const nuke = sys.predSelfDestructPhases;
    const hp = sys.predHunterHp ?? 0;
    const maxHp = sys.predHunterMaxHp ?? 290;
    const bannerTitle =
      nuke !== null && nuke !== undefined
        ? `WRIST-BOMB SELF-DESTRUCT: T-${nuke} · Flee ${locLabel(state, sys.predSelfDestructLocation ?? 'forest')}!`
        : sys.predHunterAlive
        ? `Val Verde Hunt · Jungle Hunter ${sys.predHunterUnmasked ? 'UNMASKED' : sys.predHunterCloaked ? 'Cloaked' : 'Exposed (Green Blood)'} (${hp}/${maxHp} HP)`
        : `Val Verde Hunt · Jungle Hunter Slain (${sys.predHunterSlayerName ?? 'Victor'})`;
    const bannerDetail = `Trophy Skulls: ${sys.predHunterTrophySkulls ?? 0} · Honor Spares: ${sys.predHunterSparedCount ?? 0} · Trap Hits: ${sys.predTrapHits ?? 0} · Chopper Extracted: ${sys.predChopperExtractedIds?.length ?? 0}`;

    pushBadge('lake', 'Cold Mud Camo', 'info');
    if (sys.predChopperReady) pushBadge('cornucopia', 'Chopper LZ Open', 'magic');
    for (const loc of ALL_LOCATIONS) {
      const traps = sys.predJungleTrapSectors?.[loc] ?? 0;
      if (traps > 0) pushBadge(loc, `Traps ×${traps}`, 'warn');
    }
    if (nuke !== null && nuke !== undefined && sys.predSelfDestructLocation) {
      pushBadge(sys.predSelfDestructLocation, `MINI-NUKE T-${nuke}`, 'danger');
    }

    if (sys.predHunterAlive) {
      const loc = sys.predHunterLocation ?? 'forest';
      entities.push({
        id: 'pred_jungle_hunter',
        name: sys.predHunterUnmasked ? 'Jungle Hunter (Unmasked)' : 'Yautja Jungle Hunter',
        detail: `${hp}/${maxHp} HP · ${sys.predHunterTrophySkulls ?? 0} skulls`,
        location: loc,
        colorHex: sys.predHunterUnmasked ? '#EF4444' : '#F97316',
        icon: 'giant',
        bossCard: buildBossCard('Yautja Jungle Hunter', loc, {
          id: 'boss_pred_jungle_hunter',
          colorHex: '#F97316',
          detail: 'Cloaked Apex Stalker',
          icon: 'giant',
        }),
      });
    }

    return {
      bannerTitle,
      bannerDetail,
      meterLabel: nuke !== null && nuke !== undefined ? `Self-Destruct T-${nuke}` : 'Jungle Hunter Vitality',
      meterPct:
        nuke !== null && nuke !== undefined
          ? Math.max(15, Math.min(100, ((2 - nuke) / 2) * 100))
          : Math.round((hp / Math.max(1, maxHp)) * 100),
      meterTone: nuke !== null ? 'danger' : sys.predHunterUnmasked ? 'danger' : 'warn',
      entities,
      sectorOverlays,
    };
  }

  // Bouvet Island Pyramid (AVP, 2004) Map Overlay
  const preds = sys.avpPredators ?? [];
  const alivePredCount = preds.filter((p) => p.alive).length;
  const nuke = sys.avpSelfDestructPhases;
  const bannerTitle =
    nuke !== null && nuke !== undefined
      ? `PYRAMID SELF-DESTRUCT: T-${nuke} · Escape to Whaling Station!`
      : `Bouvet Pyramid · Predators: ${alivePredCount}/3 · Warriors: ${sys.avpWarriorsActive ?? 0} · Shifts: ${sys.avpShiftCount ?? 0}`;
  const bannerDetail = `Queen: ${
    !sys.avpQueenAlive
      ? `Slain (${sys.avpQueenSlayerName ?? 'Hero'})`
      : sys.avpQueenUnchained
      ? `UNCHAINED (${sys.avpQueenHp ?? 0}/${sys.avpQueenMaxHp ?? 350} HP)`
      : 'Chained in Vault'
  } · 3-Way Clashes: ${sys.avpThreeWayClashes ?? 0} · Blooded Truces: ${sys.avpHumanYautjaTruces ?? 0}`;

  if ((sys.avpSarcophagusCasters ?? 0) > 0) {
    pushBadge('cornucopia', `Plasmacasters ×${sys.avpSarcophagusCasters}`, 'magic');
  }
  pushBadge('forest', `Wall Shift in ${sys.avpShiftCountdown ?? 1}p`, 'warn');
  if (sys.avpQueenUnchained) {
    pushBadge('field', 'Surface Climax', 'danger');
  }
  if (nuke !== null && nuke !== undefined) {
    pushBadge('cornucopia', `IMPLOSION T-${nuke}`, 'danger');
  }

  for (const pr of preds) {
    if (!pr.alive) continue;
    entities.push({
      id: `avp_pred_${pr.id}`,
      name: `${pr.name}${pr.blooded ? ' ★' : ''}`,
      detail: `${pr.hp}/${pr.maxHp} HP${pr.hasPlasmacaster ? ' · Caster' : ''}`,
      location: pr.location,
      colorHex: pr.allyTributeId ? '#22D3EE' : '#F97316',
      icon: 'giant',
      bossCard: buildBossCard(`Youngblood ${pr.name}`, pr.location, {
        id: `boss_avp_pred_${pr.id}`,
        colorHex: '#22D3EE',
        detail: pr.blooded ? 'Blooded Yautja' : 'Youngblood Hunter',
        icon: 'giant',
      }),
    });
  }

  if (sys.avpGridAlive) {
    const gLoc = sys.avpGridLocation ?? 'forest';
    entities.push({
      id: 'avp_grid',
      name: 'Grid (Alpha Xeno)',
      detail: `${sys.avpGridHp ?? 0}/${sys.avpGridMaxHp ?? 160} HP · ${sys.avpGridKills ?? 0} kills`,
      location: gLoc,
      colorHex: '#A3E635',
      icon: 'beast',
      bossCard: buildBossCard('Grid', gLoc, {
        id: 'boss_avp_grid',
        colorHex: '#A3E635',
        detail: 'Net-Scarred Alpha Warrior',
        icon: 'beast',
      }),
    });
  }

  if (sys.avpQueenAlive) {
    const qLoc = sys.avpQueenLocation ?? 'lake';
    entities.push({
      id: 'avp_queen',
      name: sys.avpQueenUnchained ? 'Unchained Queen!' : 'Chained Queen',
      detail: `${sys.avpQueenHp ?? 0}/${sys.avpQueenMaxHp ?? 350} HP`,
      location: qLoc,
      colorHex: '#EF4444',
      icon: 'beast',
      bossCard: buildBossCard('Bouvet Xenomorph Queen', qLoc, {
        id: 'boss_avp_queen',
        colorHex: '#EF4444',
        detail: '16-Foot Enslaved Matriarch',
        icon: 'beast',
      }),
    });
  }

  if ((sys.avpWarriorsActive ?? 0) > 0) {
    const wLoc = sys.avpWarriorLocation ?? 'lake';
    entities.push({
      id: 'avp_warriors',
      name: `Warriors (×${sys.avpWarriorsActive})`,
      detail: `${sys.avpWarriorKills ?? 0} kills`,
      location: wLoc,
      colorHex: '#84CC16',
      icon: 'beast',
      bossCard: buildBossCard('Pyramid Xenomorph Warriors', wLoc, {
        id: 'boss_avp_warriors',
        colorHex: '#84CC16',
        detail: 'Pyramid Brood',
        icon: 'beast',
      }),
    });
  }

  const queenPct = Math.round(((sys.avpQueenHp ?? 0) / Math.max(1, sys.avpQueenMaxHp ?? 350)) * 100);
  return {
    bannerTitle,
    bannerDetail,
    meterLabel:
      nuke !== null && nuke !== undefined
        ? `Pyramid Implosion T-${nuke}`
        : sys.avpQueenUnchained
        ? 'Unchained Queen Vitality'
        : 'Pyramid Wall-Shift Cycle',
    meterPct:
      nuke !== null && nuke !== undefined
        ? Math.max(10, Math.min(100, ((4 - nuke) / 4) * 100))
        : sys.avpQueenUnchained
        ? queenPct
        : Math.max(15, Math.min(100, Math.round(((3 - (sys.avpShiftCountdown ?? 1)) / 3) * 100))),
    meterTone: nuke !== null || sys.avpQueenUnchained ? 'danger' : 'warn',
    entities,
    sectorOverlays,
  };
}
