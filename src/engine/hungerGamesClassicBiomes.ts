import {
  WEAPONS,
  type BiomeMapOverlayState,
  type CriticalInjury,
  type EngineState,
  type LocationId,
  type LogEntry,
  type TributeState,
} from './types';
import { buildMegaBiome, BuiltMegaBiome, MegaBiomeSpec } from './biomes/biomeBuilder';
import type { SiteThemePalette } from './siteThemes';
import { getPronouns } from './weaponsAndText';
import { enforceAllCriticalInjuryIncapacitations } from './injuriesAndNeeds';

export const CLASSIC_HUNGER_GAMES_BIOME_IDS = [
  'original_capitol_arena',
  'tenth_hunger_games',
  'fiftieth_hunger_games',
] as const;

export type ClassicHungerGamesBiomeId = (typeof CLASSIC_HUNGER_GAMES_BIOME_IDS)[number];

export function isOriginalCapitolArena(stateOrThemeId: EngineState | string | undefined | null): boolean {
  const id = typeof stateOrThemeId === 'string' ? stateOrThemeId : stateOrThemeId?.config?.arenaThemeId;
  return id === 'original_capitol_arena';
}

export function isClassicHungerGamesBiome(themeId?: string | null): themeId is ClassicHungerGamesBiomeId {
  return (
    themeId === 'original_capitol_arena' ||
    themeId === 'tenth_hunger_games' ||
    themeId === 'fiftieth_hunger_games'
  );
}

function makePalette(
  bg: string,
  surface: string,
  surfaceAlt: string,
  elevated: string,
  border: string,
  accent: string,
  accentHover: string,
  accentSoft: string
): SiteThemePalette {
  return {
    bg,
    surface,
    surfaceAlt,
    surfaceElevated: elevated,
    border,
    accent,
    accentHover,
    accentFg: '#0B0F17',
    accentSoftText: accentSoft,
    textStrong: '#F8FAFC',
    text: '#E6ECF2',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    textDim: '#64748B',
  };
}

function makeClassicBiome(
  cfg: Omit<MegaBiomeSpec, 'dayOverlayTint' | 'nightOverlayTint'> & {
    dayOverlayTint?: string;
    nightOverlayTint?: string;
  }
): BuiltMegaBiome {
  return buildMegaBiome({
    dayOverlayTint: 'rgba(12,14,20,0.05)',
    nightOverlayTint: 'rgba(6,8,14,0.22)',
    ...cfg,
  });
}

export const CLASSIC_HUNGER_GAMES_MEGA_BIOMES: BuiltMegaBiome[] = [
  // 1. ORIGINAL CAPITOL ARENA (1ST–9TH HUNGER GAMES)
  makeClassicBiome({
    id: 'original_capitol_arena',
    name: 'Original Capitol Arena (1st–9th Games)',
    tagline: 'Unbombed marble amphitheater · Single arena · Pure 1-day brawl',
    description:
      'The stark, unbombed Capitol Amphitheater used for the very first nine Hunger Games. No Gamemaker disasters, no mutts, no weather, and nowhere to flee—tributes lock eyes across open sand and fight to the finish in a single brutal day.',
    backdrop: 'greek_acropolis',
    accentHex: '#D97706',
    accent2Hex: '#DC2626',
    skyPalette: ['#1C1917', '#44403C', '#78716C'],
    groundHex: '#292524',
    locations: {
      cornucopia: {
        label: 'The Capitol Amphitheater',
        narrative: 'the Capitol Amphitheater',
        desc: 'Sun-bleached gladiatorial sand ringed by towering stone walls & central weapon pile',
        icon: 'swords',
        slug: 'capitol_amphitheater',
      },
      forest: {
        label: 'The Capitol Amphitheater',
        narrative: 'the Capitol Amphitheater',
        desc: 'Open amphitheater sand with nowhere to hide',
        icon: 'swords',
        slug: 'capitol_amphitheater_north',
      },
      field: {
        label: 'The Capitol Amphitheater',
        narrative: 'the Capitol Amphitheater',
        desc: 'Open amphitheater sand under unforgiving daylight',
        icon: 'swords',
        slug: 'capitol_amphitheater_east',
      },
      lake: {
        label: 'The Capitol Amphitheater',
        narrative: 'the Capitol Amphitheater',
        desc: 'Open amphitheater sand by the iron barrier gates',
        icon: 'swords',
        slug: 'capitol_amphitheater_south',
      },
    },
    terrain: {
      climbFeatureNoun: 'marble arena wall',
      climbActionVerb: 'backs against the sheer marble arena wall',
      perchSpotPhrase: 'pinned along the smooth amphitheater wall',
      perchInPhrase: 'along the amphitheater wall',
      perchUpPhrase: 'against the wall rim',
      perchBelowPhrase: 'on the bloody sand below',
      perchWatchTarget: 'the amphitheater rim',
      bluntImpactProp: 'a weathered limestone arena pillar',
      scavengeStashSpot: 'beside the rusted weapon pile',
      scavengeWeaponSpot: 'in the central amphitheater sand',
      stealthBonus: 0,
      sponsorPriority: 'balanced',
      craftingNote: 'Bare-knuckle brutality and scavenged steel on open gladiatorial sand',
    },
    randomEncounterMultiplier: 2.0,
    predatorEncounterWeightMultiplier: 0,
    weatherMultipliers: { rain: 0, heatwave: 0, freezing: 0, fog: 0, thunderstorm: 0 },
    scarcity: {
      foodHuntMultiplier: 0,
      waterSearchMultiplier: 0,
      needsMode: 'abundant_automated',
      lakeWaterSource: 'an amphitheater iron basin',
      otherWaterSource: 'an amphitheater iron basin',
    },
    huntingGame: {
      large: ['stray arena hound', 'stray arena hounds', 'a'],
      small: ['amphitheater pigeon', 'amphitheater pigeons', 'an'],
      bird: ['rooftop crow', 'rooftop crows', 'a'],
    },
    wildlife: {
      snake: { name: 'arena viper', venomName: 'venom', ambushStyle: 'venom' },
      boar: { name: 'arena hound', combatScore: 4, meatLbs: 15, attackVerb: 'mauls' },
      bear: { name: 'armored arena mastiff', combatScore: 7, meatLbs: 30, attackVerb: 'crushes' },
      bloodMoonApex: { singular: 'Capitol war hound', plural: 'Capitol war hounds', combatScore: 8, meatLbs: 35, attackVerb: 'tears into' },
    },
    hazards: {
      insectName: 'arena wasps',
      quicksandName: 'loose amphitheater sand',
      poisonPlantName: 'bitter weed',
      mimicBirdName: 'rooftop starling',
      disabledHazards: ['jabber_jays', 'poison_berries', 'quicksand', 'snake', 'tracker_jackers'],
    },
    uniqueMechanics: {
      craftingItemName: 'Reinforced Iron Pipe',
      craftingPerk: '+1 combat strike in the amphitheater',
      twistTitle: 'One-Day Gladiatorial Showdown',
      twistSummary:
        'Single-location amphitheater with zero hazards, zero weather, and zero Gamemaker disasters—tributes clash nonstop until 2, 1, or 0 remain on Day 1.',
    },
    events: [
      {
        id: 'dust_storm',
        loc: 'field',
        slug: 'sand_squall',
        eventName: 'Amphitheater Dust Squall',
        effectKind: 'dust',
        motif: 'collapse_quake',
        verbDeath: 'blinded and cut down in the dust',
        failPhrase: 'staggers through stinging sand',
        introText: 'Choking dust sweeps across the arena floor.',
        injuryKind: 'blunt',
        escapePhrase: 'shields their eyes and keeps fighting',
      },
    ],
    finalEvents: [
      {
        id: 'dome',
        slug: 'iron_ring',
        title: 'Final Amphitheater Reckoning',
        motif: 'closing_dome',
        intro: 'Peacekeeper floodlights lock onto the center of the Capitol Amphitheater as the last survivors circle each other on crimson sand!',
        failText: 'is cornered against the marble wall',
        cause: 'cut down during the Final Amphitheater Reckoning',
        useStr: true,
      },
      {
        id: 'dome',
        slug: 'torch_ring',
        title: 'Closing Amphitheater Gates',
        motif: 'hub_citadel',
        intro: 'Heavy iron barriers rattle inward across the amphitheater sand, leaving no room left to retreat!',
        failText: 'is pinned against the iron grate',
        cause: 'crushed against the closing amphitheater gates',
        useStr: true,
      },
      {
        id: 'mutts',
        slug: 'blood_sand',
        title: 'Sudden Death on the Sand',
        motif: 'blood_hunt',
        intro: 'The Capitol trumpets sound a single harsh note—the final survivors charge into open sand!',
        failText: 'falls on the open sand',
        cause: 'slain during Sudden Death on the Sand',
        useStr: false,
      },
      {
        id: 'dome',
        slug: 'last_bell',
        title: 'The Last Bell',
        motif: 'hub_citadel',
        intro: 'A final bronze bell echoes across the stone stadium as the last tributes collide!',
        failText: 'drops beneath the stadium lights',
        cause: 'felled beneath the stadium lights',
        useStr: false,
      },
    ],
    weaponOverrides: {},
    armorOverrides: {},
    siteTheme: {
      subtitle: '1st–9th Games · Stark Gladiatorial Amphitheater',
      palette: makePalette('#110F0E', '#1C1917', '#262220', '#312B28', '#44403C', '#D97706', '#F59E0B', '#FCD34D'),
    },
  }),

  // 2. 10TH HUNGER GAMES (BOMBED CAPITOL ARENA — THE BALLAD OF SONGBIRDS AND SNAKES)
  makeClassicBiome({
    id: 'tenth_hunger_games',
    name: '10th Hunger Games (Bombed Arena)',
    tagline: 'Cratered amphitheater · Rebel-bombed tunnels · Mentor drones & Rainbow Snakes',
    description:
      'Inspired by The Ballad of Songbirds and Snakes: rebel bombs have blown open the Capitol Amphitheater’s service tunnels and grandstands. Academy mentor drones drop erratic supplies and rat poison while Dr. Volumnia Gaul prepares to unleash her iridescent Rainbow Mutt Snakes.',
    backdrop: 'warzone_front',
    accentHex: '#EAB308',
    accent2Hex: '#EC4899',
    skyPalette: ['#171419', '#382B36', '#6B5860'],
    groundHex: '#231F20',
    locations: {
      cornucopia: {
        label: 'Arena Floor & Weapon Pile',
        narrative: 'the Arena Floor & Weapon Pile',
        desc: 'Blast-scarred amphitheater sand, rusted arms heap & Reaper’s solemn flag vigil',
        icon: 'swords',
        slug: 'arena_floor_pile',
      },
      forest: {
        label: 'Bombed Service Tunnels',
        narrative: 'the Bombed Service Tunnels',
        desc: 'Pitch-black rebel-blasted corridors, dripping pipes & echoing catacombs beneath the stands',
        icon: 'skull',
        slug: 'bombed_tunnels',
      },
      field: {
        label: 'Shattered Grandstands & Beams',
        narrative: 'the Shattered Grandstands & Beams',
        desc: 'Cracked concrete tiers, exposed steel rafters & precarious sniper perches above the dust',
        icon: 'building',
        slug: 'shattered_grandstands',
      },
      lake: {
        label: 'Rubble Cisterns & Flooded Pits',
        narrative: 'the Rubble Cisterns & Flooded Pits',
        desc: 'Broken storm drains & murky rainwater puddles where rat poison lurks unseen',
        icon: 'droplets',
        slug: 'rubble_cisterns',
      },
    },
    terrain: {
      climbFeatureNoun: 'exposed steel girder',
      climbActionVerb: 'scales an exposed grandstand steel girder',
      perchSpotPhrase: 'balanced high on the shattered steel rafters',
      perchInPhrase: 'up in the grandstand rafters',
      perchUpPhrase: 'aloft on the bent iron beam',
      perchBelowPhrase: 'amid the concrete rubble below',
      perchWatchTarget: 'the grandstand beams',
      bluntImpactProp: 'a fractured concrete grandstand column',
      scavengeStashSpot: 'inside a blasted ticket booth',
      scavengeWeaponSpot: 'amid the rusted arena weapon pile',
      stealthBonus: 1,
      sponsorPriority: 'water',
      craftingNote: 'Salvaged rebar spears, rat-poison vials & scent-treated handkerchiefs',
    },
    randomEncounterMultiplier: 1.15,
    predatorEncounterWeightMultiplier: 0.45,
    weatherMultipliers: { rain: 1.1, heatwave: 1.2, freezing: 0.5, fog: 1.0, thunderstorm: 0.8 },
    scarcity: {
      foodHuntMultiplier: 0.75,
      waterSearchMultiplier: 0.85,
      needsMode: 'scavenge',
      lakeWaterSource: 'the murky Rubble Cisterns',
      otherWaterSource: 'a dripping broken service pipe',
    },
    huntingGame: {
      large: ['scavenged Peacekeeper ration crate', 'scavenged Peacekeeper ration crates', 'a'],
      small: ['tunnel rat', 'tunnel rats', 'a'],
      bird: ['rooftop pigeon', 'rooftop pigeons', 'a'],
    },
    wildlife: {
      snake: { name: 'iridescent Rainbow Mutt Viper', venomName: 'Gaul neurotoxin', ambushStyle: 'venom' },
      boar: { name: 'rabid tunnel hound', combatScore: 5, meatLbs: 18, attackVerb: 'snaps at' },
      bear: { name: 'malfunctioning Peacekeeper drone swarm', combatScore: 7, meatLbs: 20, attackVerb: 'slams into' },
      bloodMoonApex: { singular: 'Dr. Gaul’s Rainbow Mutt Viper', plural: 'Dr. Gaul’s Rainbow Mutt Vipers', combatScore: 9, meatLbs: 25, attackVerb: 'strikes' },
    },
    hazards: {
      insectName: 'rubble flies',
      quicksandName: 'unstable rubble pit',
      poisonPlantName: 'rat-poisoned puddle',
      mimicBirdName: 'jabberjay prototype',
      disabledHazards: ['poison_berries', 'tracker_jackers'],
    },
    uniqueMechanics: {
      craftingItemName: 'Scent-Treated Handkerchief',
      craftingPerk: 'Grants immunity to Dr. Gaul’s Rainbow Mutt Snakes',
      twistTitle: 'Dr. Gaul’s Experiment & Academy Mentors',
      twistSummary:
        'Erratic mentor drones drop bread, water, scent tokens, or rat poison; rabid infections flare; and Dr. Gaul unleashes her lethal Rainbow Mutt Snakes across the ruins.',
    },
    events: [
      {
        id: 'drones',
        loc: 'field',
        slug: 'rogue_mentor_drones',
        eventName: 'Malfunctioning Mentor Drone Swarm',
        effectKind: 'drones',
        motif: 'laser_drones',
        verbDeath: 'bludgeoned by a haywire Capitol delivery drone',
        failPhrase: 'is clipped by a spinning bronze rotor',
        introText: 'Dozens of erratic Academy mentor drones lose signal and dive-bomb the Shattered Grandstands!',
        injuryKind: 'claw_gash',
        escapePhrase: 'ducks beneath a concrete overhang',
      },
      {
        id: 'collapse',
        loc: 'forest',
        slug: 'tunnel_cave_in',
        eventName: 'Rebel Blast Aftershock Cave-In',
        effectKind: 'collapse',
        motif: 'collapse_quake',
        verbDeath: 'buried alive in the collapsing Bombed Service Tunnels',
        failPhrase: 'is pinned by falling masonry',
        introText: 'Weakened by the rebel bombing, the brick ceiling of the Bombed Service Tunnels caves in!',
        injuryKind: 'blunt',
        escapePhrase: 'dives clear through a shattered service arch',
      },
      {
        id: 'acid_fog',
        loc: 'lake',
        slug: 'chemical_seep',
        eventName: 'Choking Dust & Rat-Poison Runoff',
        effectKind: 'acid_fog',
        motif: 'toxic_gas',
        verbDeath: 'overcome by toxic dust and tainted runoff',
        failPhrase: 'chokes on acrid chemical fumes',
        introText: 'Plaster dust and ruptured industrial canisters flood the Rubble Cisterns with caustic vapor!',
        injuryKind: 'poison',
        escapePhrase: 'ties cloth over their mouth and scrambles uphill',
      },
    ],
    finalEvents: [
      {
        id: 'mutts',
        slug: 'rainbow_viper_flood',
        title: 'Dr. Gaul’s Rainbow Snake Deluge',
        motif: 'swarm_creatures',
        intro: 'Glass tanks shatter from the ceiling above the Arena Floor—thousands of neon-scaled Rainbow Mutt Snakes pour across the sand in a writhing rainbow tide!',
        failText: 'is engulfed by iridescent vipers',
        cause: 'overwhelmed by Dr. Gaul’s Rainbow Mutt Snakes',
        useStr: false,
      },
      {
        id: 'dome',
        slug: 'grandstand_collapse',
        title: 'Total Grandstand Collapse',
        motif: 'collapse_quake',
        intro: 'The remaining concrete tiers around the bombed amphitheater shear loose, forcing every last tribute onto the central Arena Floor!',
        failText: 'is crushed beneath tumbling concrete slabs',
        cause: 'crushed in the Total Grandstand Collapse',
        useStr: true,
      },
      {
        id: 'dome',
        slug: 'incendiary_clearance',
        title: 'Capitol Incendiary Clearance',
        motif: 'fire_blaze',
        intro: 'Dr. Gaul orders incendiary shells fired into the outer tunnels and stands, driving the final tributes into a ring of fire on the Arena Floor!',
        failText: 'is overtaken by the blazing rubble',
        cause: 'consumed by the Capitol Incendiary Clearance',
        useStr: false,
      },
      {
        id: 'birds',
        slug: 'jabberjay_frenzy',
        title: 'Prototype Mutt & Drone Lockdown',
        motif: 'laser_drones',
        intro: 'Screeching prototype mutts and armed Peacekeeper drones seal every tunnel exit, forcing a final showdown at the Weapon Pile!',
        failText: 'is cornered by Peacekeeper drones',
        cause: 'cut down during the Prototype Mutt & Drone Lockdown',
        useStr: true,
      },
    ],
    weaponOverrides: {},
    armorOverrides: {},
    siteTheme: {
      subtitle: 'The Ballad of Songbirds & Snakes · Bombed Capitol Arena',
      palette: makePalette('#120F14', '#1E1A22', '#28222D', '#352D3B', '#4B4052', '#EAB308', '#FACC15', '#FDE047'),
    },
  }),

  // 3. 50TH HUNGER GAMES (2ND QUARTER QUELL — SUNRISE ON THE REAPING)
  makeClassicBiome({
    id: 'fiftieth_hunger_games',
    name: '50th Hunger Games (2nd Quarter Quell)',
    tagline: 'Poisoned paradise · Great Volcano · Forcefield cliff rebound & Quell mutts',
    description:
      'Inspired by Sunrise on the Reaping: a breathtaking pastel paradise of golden meadows, turquoise brooks, and fragrant blossoms where almost every berry, petal, and drop of water is laced with poison. Towering above it all looms the Great Volcano—and beyond the jagged cliff rim waits an invisible rebound forcefield.',
    backdrop: 'emerald_cliffs',
    accentHex: '#10B981',
    accent2Hex: '#F472B6',
    skyPalette: ['#0F2922', '#1D4ED8', '#F472B6'],
    groundHex: '#132A20',
    locations: {
      cornucopia: {
        label: 'Golden Cornucopia Meadow',
        narrative: 'the Golden Cornucopia Meadow',
        desc: 'Sun-drenched wildflowers, sweet intoxicating scent & the gleaming Quarter Quell horn',
        icon: 'sun',
        slug: 'golden_meadow',
      },
      forest: {
        label: 'Enchanted Poison Woods',
        narrative: 'the Enchanted Poison Woods',
        desc: 'Pastel canopy alive with golden carnivorous squirrels, stinging butterflies & toxic sap',
        icon: 'trees',
        slug: 'poison_woods',
      },
      field: {
        label: 'Volcanic Ridge & Forcefield Cliff',
        narrative: 'the Volcanic Ridge & Forcefield Cliff',
        desc: 'Jagged basalt rim overlooking the Great Volcano and the invisible rebound forcefield abyss',
        icon: 'mountain',
        slug: 'forcefield_cliff',
      },
      lake: {
        label: 'Pristine Turquoise Streams',
        narrative: 'the Pristine Turquoise Streams',
        desc: 'Sparkling jewel-blue creeks and glowing fruit groves—deceptively deadly if drunk untested',
        icon: 'droplets',
        slug: 'turquoise_streams',
      },
    },
    terrain: {
      climbFeatureNoun: 'blossoming canopy bough',
      climbActionVerb: 'climbs into a blossoming canopy bough',
      perchSpotPhrase: 'hidden among shimmering pastel blossoms',
      perchInPhrase: 'in the flowering canopy',
      perchUpPhrase: 'high in the fragrant boughs',
      perchBelowPhrase: 'on the glowing meadow floor below',
      perchWatchTarget: 'the pastel canopy',
      bluntImpactProp: 'a jagged volcanic basalt boulder',
      scavengeStashSpot: 'inside a hidden sub-arena maintenance hatch',
      scavengeWeaponSpot: 'beside the golden Quarter Quell Cornucopia',
      stealthBonus: 1,
      sponsorPriority: 'antidote',
      craftingNote: 'Charcoal water filters, volcanic obsidian blades & sub-arena sabotage kits',
    },
    randomEncounterMultiplier: 1.2,
    predatorEncounterWeightMultiplier: 1.35,
    weatherMultipliers: { rain: 0.9, heatwave: 1.25, freezing: 0.35, fog: 1.15, thunderstorm: 1.1 },
    scarcity: {
      foodHuntMultiplier: 1.15,
      waterSearchMultiplier: 0.85,
      needsMode: 'standard',
      lakeWaterSource: 'the Pristine Turquoise Streams (requires careful purification)',
      otherWaterSource: 'a collected rainwater leaf-cup',
    },
    huntingGame: {
      large: ['iridescent meadow stag', 'iridescent meadow stags', 'an'],
      small: ['pastel meadow rabbit', 'pastel meadow rabbits', 'a'],
      bird: ['sweet-song thrush', 'sweet-song thrushes', 'a'],
    },
    wildlife: {
      snake: { name: 'neon blossom viper', venomName: 'sweet-nectar neurotoxin', ambushStyle: 'venom' },
      boar: { name: 'pack of Golden Carnivorous Squirrels', combatScore: 6, meatLbs: 12, attackVerb: 'swarms and shreds' },
      bear: { name: 'flock of Fluffy Pink Razor-Beak Birds', combatScore: 7, meatLbs: 18, attackVerb: 'dives and impales' },
      bloodMoonApex: { singular: 'Golden Carnivorous Squirrel Swarm', plural: 'Golden Carnivorous Squirrel Swarms', combatScore: 9, meatLbs: 20, attackVerb: 'devours' },
    },
    hazards: {
      insectName: 'Stinging Candy-Winged Butterflies',
      quicksandName: 'volcanic ash sinkhole',
      poisonPlantName: 'luminous Quarter Quell berries',
      mimicBirdName: 'fluffy pink razor-beak bird',
    },
    uniqueMechanics: {
      craftingItemName: 'Sub-Arena Sabotage Charge',
      craftingPerk: 'Disrupts Gamemaker mutt pods & boosts combat tactics',
      twistTitle: 'Poisoned Paradise, Great Volcano & Forcefield Rebound',
      twistSummary:
        'Nearly every natural fruit and stream hides lethal poison; the Great Volcano erupts mid-game; clever tributes can sabotage the sub-arena or weaponize the invisible Forcefield Cliff!',
    },
    events: [
      {
        id: 'fire_storm',
        loc: 'field',
        slug: 'volcanic_ash_barrage',
        eventName: 'Great Volcano Pyroclastic Surge',
        effectKind: 'fire',
        motif: 'fire_blaze',
        verbDeath: 'incinerated by a pyroclastic surge from the Great Volcano',
        failPhrase: 'is seared by falling magma cinders',
        introText: 'The Great Volcano roars violently, hurling glowing boulders and scorching ash down the Volcanic Ridge!',
        injuryKind: 'burn',
        escapePhrase: 'dives beneath a basalt ledge just ahead of the lava spray',
      },
      {
        id: 'swarm',
        loc: 'forest',
        slug: 'golden_squirrel_frenzy',
        eventName: 'Golden Carnivorous Squirrel Stampede',
        effectKind: 'swarm',
        motif: 'swarm_creatures',
        verbDeath: 'picked clean by a relentless wave of Golden Carnivorous Squirrels',
        failPhrase: 'is savagely bitten across the limbs by golden squirrels',
        introText: 'A glittering river of Golden Carnivorous Squirrels pours down the trunks of the Enchanted Poison Woods!',
        injuryKind: 'claw_gash',
        escapePhrase: 'leaps across a wide stream to break the squirrel pack’s scent',
      },
      {
        id: 'acid_fog',
        loc: 'lake',
        slug: 'nectar_toxin_mist',
        eventName: 'Sweet-Scented Poison Pollen Cloud',
        effectKind: 'acid_fog',
        motif: 'toxic_gas',
        verbDeath: 'paralyzed and suffocated by sweet-smelling Quell pollen',
        failPhrase: 'inhales shimmering pink toxin mist',
        introText: 'Blossoms along the Pristine Turquoise Streams burst open in unison, blanketing the valley in sweet, deadly pollen!',
        injuryKind: 'poison',
        escapePhrase: 'holds their breath and sprints uphill out of the pink haze',
      },
    ],
    finalEvents: [
      {
        id: 'dome',
        slug: 'forcefield_cliff_showdown',
        title: 'Forcefield Cliff Edge Reckoning',
        motif: 'closing_dome',
        intro: 'Lava fissures and Gamemaker mutts drive the last survivors up onto the Volcanic Ridge—right beside the shimmering invisible Forcefield Cliff!',
        failText: 'is hurled toward the forcefield abyss',
        cause: 'eliminated at the Forcefield Cliff Edge Reckoning',
        useStr: false,
        edgeHazard: {
          noun: 'rebound forcefield abyss',
          causeNoun: 'the rebound forcefield cliff',
          slipVerb: 'stumbles against the crackling invisible barrier',
        },
      },
      {
        id: 'dome',
        slug: 'volcano_cataclysm',
        title: 'Final Eruption of the Great Volcano',
        motif: 'fire_blaze',
        intro: 'The Great Volcano splits wide open! Rivers of molten rock circle the Golden Cornucopia Meadow as ash blots out the pastel sky!',
        failText: 'is swallowed by an advancing lava wall',
        cause: 'consumed by the Final Eruption of the Great Volcano',
        useStr: true,
      },
      {
        id: 'mutts',
        slug: 'quell_mutt_convergence',
        title: 'Quarter Quell Mutt Convergence',
        motif: 'apex_pack',
        intro: 'Golden Carnivorous Squirrels and Fluffy Pink Razor-Beak Birds descend simultaneously on the last tributes standing!',
        failText: 'is torn apart by Quarter Quell mutts',
        cause: 'slain during the Quarter Quell Mutt Convergence',
        useStr: false,
      },
      {
        id: 'flood',
        slug: 'poison_paradise_bloom',
        title: 'Full-Arena Poison Bloom',
        motif: 'toxic_gas',
        intro: 'Every flower in the 50th Hunger Games arena blooms at once, flooding the outer sectors with toxic nectar and forcing a final clash at the Cornucopia!',
        failText: 'succumbs to the intoxicating lethal pollen',
        cause: 'poisoned during the Full-Arena Poison Bloom',
        useStr: false,
      },
    ],
    weaponOverrides: {},
    armorOverrides: {},
    siteTheme: {
      subtitle: 'Sunrise on the Reaping · 50th Hunger Games (2nd Quarter Quell)',
      palette: makePalette('#0B1916', '#122620', '#18332B', '#214238', '#2F5B4E', '#10B981', '#34D399', '#6EE7B7'),
    },
  }),
];

export function initClassicHungerGamesBiomeState(state: EngineState): void {
  const biomeId = state.config.arenaThemeId;
  if (!isClassicHungerGamesBiome(biomeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;

  if (biomeId === 'tenth_hunger_games') {
    sys.hg10SnakesReleased = false;
    sys.hg10SnakesLocation = 'cornucopia';
    sys.hg10SnakesKills = 0;
    sys.hg10DrGaulEnraged = false;
    sys.hg10ReaperMorgueCount = 0;
    sys.hg10TaintedPuddleLocs = [];
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (!t) continue;
      if (!t.biomeState) t.biomeState = {};
      t.biomeState.hg10HasScentToken = false;
      t.biomeState.hg10HasRatPoison = false;
      t.biomeState.hg10HasRabies = false;
      t.biomeState.hg10RabiesTurns = 0;
      t.biomeState.hg10ReaperFlagHonored = false;
      t.biomeState.hg10MentorDroneCount = 0;
    }
  } else if (biomeId === 'fiftieth_hunger_games') {
    sys.hg50VolcanoPressure = 18;
    sys.hg50VolcanoErupted = false;
    sys.hg50SubArenaSabotaged = false;
    sys.hg50SabotageDisruptTurns = 0;
    sys.hg50MuttSwarmLoc = null;
    sys.hg50MuttSwarmKind = null;

    // Pair district mates into Quarter Quell twin/district support bonds
    const byDistrict = new Map<number, TributeState[]>();
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (!t) continue;
      if (!t.biomeState) t.biomeState = {};
      t.biomeState.hg50DiscoveredForcefield = false;
      t.biomeState.hg50ForcefieldReboundKills = 0;
      t.biomeState.hg50SabotagedSubArena = false;
      t.biomeState.hg50PoisonedForageCount = 0;
      const arr = byDistrict.get(t.district) ?? [];
      arr.push(t);
      byDistrict.set(t.district, arr);
    }
    for (const [, members] of byDistrict) {
      for (let i = 0; i + 1 < members.length; i += 2) {
        const a = members[i];
        const b = members[i + 1];
        if (a.biomeState && b.biomeState) {
          a.biomeState.hg50QuellTwinBondId = b.id;
          b.biomeState.hg50QuellTwinBondId = a.id;
        }
      }
    }
  }
}

export function getClassicHungerGamesCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.hg10HasRabies) bonus += 1.5; // rabid fury
  if (bs.hg10HasRatPoison) bonus += 0.6;
  if (bs.hg50DiscoveredForcefield && t.location === 'field') bonus += 1.2;
  if (bs.hg50SabotagedSubArena) bonus += 0.7;
  return bonus;
}

export function getClassicHungerGamesTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];
  if (bs.hg10HasScentToken) tags.push('Scent Token');
  if (bs.hg10HasRatPoison) tags.push('Rat Poison');
  if (bs.hg10HasRabies) tags.push('Rabid');
  if (bs.hg10ReaperFlagHonored) tags.push('Flag Vigil');
  if (bs.hg50DiscoveredForcefield) tags.push('Knows Forcefield');
  if ((bs.hg50ForcefieldReboundKills ?? 0) > 0) tags.push(`Forcefield Kill x${bs.hg50ForcefieldReboundKills}`);
  if (bs.hg50SabotagedSubArena) tags.push('Sub-Arena Saboteur');
  return tags;
}

export function getClassicHungerGamesUniqueItems(t: TributeState): {
  label: string;
  detail?: string;
  tone?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose' | 'slate';
}[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: {
    label: string;
    detail?: string;
    tone?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose' | 'slate';
  }[] = [];
  if (bs.hg10HasScentToken) {
    items.push({
      label: 'Scent-Treated Handkerchief',
      detail: 'Protects against Dr. Gaul’s Rainbow Mutt Snakes',
      tone: 'emerald',
    });
  }
  if (bs.hg10HasRatPoison) {
    items.push({
      label: 'Capitol Rat Poison Vial',
      detail: 'Can taint rainwater puddles or ambush a rival',
      tone: 'rose',
    });
  }
  if (bs.hg50SabotagedSubArena) {
    items.push({
      label: 'Sub-Arena Saboteur',
      detail: 'Ruptured the sub-arena water main (+0.7 combat)',
      tone: 'sky',
    });
  }
  return items;
}

export function buildClassicHungerGamesMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  const biomeId = state.config.arenaThemeId;
  const sys = state.biomeSystemState;
  if (!sys) return undefined;

  if (biomeId === 'tenth_hunger_games') {
    const entities: BiomeMapOverlayState['entities'] = [];
    const sectorOverlays: BiomeMapOverlayState['sectorOverlays'] = {};
    if (sys.hg10SnakesReleased && sys.hg10SnakesLocation) {
      entities.push({
        id: 'hg10_rainbow_snakes',
        name: 'Dr. Gaul’s Rainbow Snakes',
        location: sys.hg10SnakesLocation,
        colorHex: '#EC4899',
        icon: 'beast',
        detail: `${sys.hg10SnakesKills ?? 0} kills`,
      });
      sectorOverlays[sys.hg10SnakesLocation] = {
        badges: [{ label: 'Rainbow Snakes', tone: 'danger' }],
      };
    }
    for (const loc of sys.hg10TaintedPuddleLocs ?? []) {
      const existing = sectorOverlays[loc]?.badges ?? [];
      sectorOverlays[loc] = {
        badges: [...existing, { label: 'Rat-Poisoned Water', tone: 'warn' }],
      };
    }
    return {
      bannerTitle: '10th Hunger Games · Bombed Arena',
      bannerDetail: sys.hg10SnakesReleased
        ? `Dr. Gaul’s Rainbow Mutt Snakes loose (${sys.hg10SnakesKills ?? 0} kills)`
        : 'Academy Mentor Drones & Bombed Service Tunnels',
      entities,
      sectorOverlays,
    };
  }

  if (biomeId === 'fiftieth_hunger_games') {
    const entities: BiomeMapOverlayState['entities'] = [];
    const sectorOverlays: BiomeMapOverlayState['sectorOverlays'] = {
      field: { badges: [{ label: 'Rebound Forcefield Rim', tone: 'magic' }] },
    };
    if (sys.hg50MuttSwarmLoc && sys.hg50MuttSwarmKind) {
      const label =
        sys.hg50MuttSwarmKind === 'squirrels'
          ? 'Golden Carnivorous Squirrels'
          : sys.hg50MuttSwarmKind === 'pink_birds'
          ? 'Fluffy Pink Razor-Beak Birds'
          : 'Candy-Winged Butterflies';
      entities.push({
        id: `hg50_mutts_${sys.hg50MuttSwarmKind}`,
        name: label,
        location: sys.hg50MuttSwarmLoc,
        colorHex: sys.hg50MuttSwarmKind === 'squirrels' ? '#F59E0B' : '#F472B6',
        icon: 'beast',
      });
      const existing = sectorOverlays[sys.hg50MuttSwarmLoc]?.badges ?? [];
      sectorOverlays[sys.hg50MuttSwarmLoc] = {
        badges: [...existing, { label, tone: 'danger' }],
      };
    }
    const pct = Math.min(100, sys.hg50VolcanoPressure ?? 0);
    return {
      bannerTitle: '50th Hunger Games · 2nd Quarter Quell',
      bannerDetail: sys.hg50VolcanoErupted
        ? 'Great Volcano Erupted · Poisoned Paradise'
        : sys.hg50SubArenaSabotaged
        ? 'Sub-Arena Sabotaged · Mutt Pods Disrupted'
        : 'Poisoned Paradise · Forcefield Cliff Rim Active',
      meterLabel: sys.hg50VolcanoErupted ? 'Great Volcano (Erupted)' : 'Great Volcano Pressure',
      meterPct: sys.hg50VolcanoErupted ? 100 : pct,
      meterTone: sys.hg50VolcanoErupted || pct >= 75 ? 'danger' : pct >= 50 ? 'warn' : 'ok',
      entities,
      sectorOverlays,
    };
  }

  return undefined;
}

/**
 * 50th Hunger Games: "Everything Beautiful Is Poisonous" check when foraging or drinking untreated water.
 * Returns true if the tribute was poisoned (logged + injured or killed).
 */
export function checkQuell50PoisonedForage(
  state: EngineState,
  t: TributeState,
  sourceKind: 'water' | 'forage',
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number,
  killFn: (victim: TributeState, cause: string, logs: LogEntry[]) => void
): boolean {
  if (state.config.arenaThemeId !== 'fiftieth_hunger_games' || !t.alive) return false;
  // Smart tributes or those with a water filter/antidote often spot the poison
  const avoidChance = Math.max(0.15, Math.min(0.82, 0.45 + t.int * 0.1 + (t.hasWaterFilter ? 0.25 : 0)));
  if (rng() < avoidChance) return false;

  if (!t.biomeState) t.biomeState = {};
  t.biomeState.hg50PoisonedForageCount = (t.biomeState.hg50PoisonedForageCount ?? 0) + 1;

  if (t.hasWaterFilter && sourceKind === 'water') {
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      locationId: t.location,
      text: `POISONED PARADISE! The crystal-clear turquoise water burns with sweet arena toxin—${t.name} runs it through ${getPronouns(t).poss} water filter and neutralizes the poison!`,
      involvedIds: [t.id],
    });
    return false;
  }

  const lethalChance = sourceKind === 'water' ? 0.28 : 0.22;
  if (rng() < lethalChance) {
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      locationId: t.location,
      text:
        sourceKind === 'water'
          ? `POISONED PARADISE!! Deceived by the jewel-bright brook, ${t.name} drinks deeply from the toxic turquoise stream and collapses within seconds!`
          : `POISONED PARADISE!! Tempted by shimmering pastel berries in the 50th Quell arena, ${t.name} swallows a lethal sweet-nectar toxin and collapses!`,
      involvedIds: [t.id],
    });
    killFn(
      t,
      sourceKind === 'water'
        ? 'drank from a lethally poisoned turquoise stream in the 50th Hunger Games arena'
        : 'ate lethally poisoned pastel berries in the 50th Hunger Games arena',
      logs
    );
    return true;
  }

  t.criticalInjuries.push({
    id: makeEntryId(),
    kind: 'wound',
    bodyPart: 'stomach',
    woundType: 'sweet-nectar arena poisoning',
    isBlunt: false,
    isBandaged: false,
    halfDaysUnbandaged: 0,
    daysRemaining: 2,
    causedByName: 'Poisoned Paradise Flora',
  });
  logs.push({
    id: makeEntryId(),
    category: 'medical',
    locationId: t.location,
    text:
      sourceKind === 'water'
        ? `POISONED PARADISE! The glittering stream water sears ${t.name}’s throat with sweet-smelling arena poison—${t.name} violently purges it, left critically poisoned!`
        : `POISONED PARADISE! The luminous fruit ${t.name} bit into oozes sweet paralytic sap, leaving ${t.name} critically poisoned!`,
    involvedIds: [t.id],
  });
  enforceAllCriticalInjuryIncapacitations(state, logs, `Day ${state.dayNumber}`, [t.id]);
  return true;
}

/**
 * 50th Hunger Games: Forcefield Cliff Edge Rebound!
 * Triggered during combat on the Volcanic Ridge ('field') OR during the Final Battle!
 * Supports BOTH thrown/ranged weapons (0.44 Final / 0.30 Rim) AND melee cliff-edge baits (0.24 Final / 0.14 Rim).
 */
export function tryQuell50ForcefieldRebound(
  state: EngineState,
  defender: TributeState,
  attacker: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number,
  killFn: (victim: TributeState, cause: string, killerId?: string) => void
): boolean {
  if (state.config.arenaThemeId !== 'fiftieth_hunger_games') return false;
  if (!defender.alive || !attacker.alive) return false;
  const isFinal = Boolean(state.finalEventOccurred);
  const atForcefieldRim = defender.location === 'field' || isFinal;
  if (!atForcefieldRim) return false;
  if (!defender.biomeState?.hg50DiscoveredForcefield && defender.int < 1 && !isFinal) return false;

  const w = WEAPONS[attacker.weaponId];
  const isRangedOrThrown = Boolean(
    w &&
      (w.style === 'ranged' ||
        /axe|knife|dagger|spear|trident|javelin|bow|crossbow|sling|dart|star/i.test(`${w.id} ${w.name}`))
  );

  const chance = isRangedOrThrown
    ? isFinal
      ? 0.44
      : 0.30
    : isFinal
    ? 0.24
    : 0.14;

  if (rng() >= chance) return false;

  if (!defender.biomeState) defender.biomeState = {};
  defender.biomeState.hg50DiscoveredForcefield = true;
  defender.biomeState.hg50ForcefieldReboundKills =
    (defender.biomeState.hg50ForcefieldReboundKills ?? 0) + 1;
  defender.spotlightPopularityBonus = (defender.spotlightPopularityBonus ?? 0) + 4;

  const weaponLabel = w?.name ?? 'blade';
  logs.push({
    id: makeEntryId(),
    category: 'combat',
    locationId: defender.location,
    text: isRangedOrThrown
      ? `FORCEFIELD CLIFF REBOUND!! Dropping flat at the brink of the abyss, ${defender.name} baits ${attacker.name} into hurling ${getPronouns(attacker).poss} ${weaponLabel} past ${getPronouns(defender).obj}—the invisible Quarter Quell forcefield snaps it straight back into ${attacker.name} with lethal force!`
      : `FORCEFIELD CLIFF REBOUND!! Sidestepping at the sheer rim of the abyss, ${defender.name} tricks ${attacker.name} into lunging headfirst into the invisible Quarter Quell forcefield—which rebounds ${attacker.name} violently back onto ${getPronouns(attacker).poss} own ${weaponLabel}!`,
    involvedIds: [defender.id, attacker.id],
    orangeEventIds: [defender.id],
  });
  killFn(
    attacker,
    `killed when ${defender.name} weaponized the invisible Forcefield Cliff edge to rebound ${attacker.name}’s own attack`,
    defender.id
  );
  return true;
}

/**
 * Per-phase deep mechanics for the 10th Hunger Games & 50th Hunger Games.
 * (Original Capitol Arena intentionally skips all hazards & biome phase ticks.)
 */
export function processClassicHungerGamesPhase(
  state: EngineState,
  pageKind: 'day' | 'night',
  dayNumber: number,
  rng: () => number,
  makeEntryId: () => string,
  killFn: (victim: TributeState, cause: string, killerId?: string | null, targetLogs?: LogEntry[]) => void,
  applyInjuryFn?: (victim: TributeState, injury: CriticalInjury, targetLogs: LogEntry[]) => void
): LogEntry[] {
  const biomeId = state.config.arenaThemeId;
  if (biomeId !== 'tenth_hunger_games' && biomeId !== 'fiftieth_hunger_games') return [];
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  if (living.length <= 1) return logs;

  const pushInjury = (t: TributeState, woundType: string, causedByName: string) => {
    const inj: CriticalInjury = {
      id: makeEntryId(),
      kind: 'wound',
      bodyPart: 'stomach',
      woundType,
      isBlunt: false,
      isBandaged: false,
      halfDaysUnbandaged: 0,
      daysRemaining: 2,
      causedByName,
    };
    if (applyInjuryFn) {
      applyInjuryFn(t, inj, logs);
    } else {
      t.criticalInjuries.push(inj);
      enforceAllCriticalInjuryIncapacitations(
        state,
        logs,
        `${pageKind === 'night' ? 'Night' : 'Day'} ${dayNumber}`,
        [t.id]
      );
    }
  };

  // =========================================================================
  // 10TH HUNGER GAMES — THE BALLAD OF SONGBIRDS AND SNAKES
  // =========================================================================
  if (biomeId === 'tenth_hunger_games') {
    const allLocs: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
    const locName = (l: LocationId) =>
      l === 'cornucopia'
        ? 'the Arena Floor & Weapon Pile'
        : l === 'forest'
        ? 'the Bombed Service Tunnels'
        : l === 'field'
        ? 'the Shattered Grandstands & Beams'
        : 'the Rubble Cisterns & Flooded Pits';

    // 1. Capitol Academy Mentor Drone Drop (water/bread, Scent Token, Rat Poison, or rogue crash!)
    if (rng() < 0.62) {
      const recipient = living[Math.floor(rng() * living.length)];
      if (!recipient.biomeState) recipient.biomeState = {};
      recipient.biomeState.hg10MentorDroneCount = (recipient.biomeState.hg10MentorDroneCount ?? 0) + 1;
      const roll = rng();
      if (roll < 0.22 && !recipient.biomeState.hg10HasScentToken) {
        recipient.biomeState.hg10HasScentToken = true;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: recipient.location,
          text: `ACADEMY MENTOR DRONE! Buzzing erratically over ${locName(recipient.location)}, a Capitol mentor’s drone drops a perfume-scented handkerchief straight into ${recipient.name}’s hands—${recipient.name} tucks the Scent Token away!`,
          involvedIds: [recipient.id],
        });
      } else if (roll < 0.40 && !recipient.biomeState.hg10HasRatPoison) {
        recipient.biomeState.hg10HasRatPoison = true;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: recipient.location,
          text: `COVERT MENTOR DROP! Under cover of dust in ${locName(recipient.location)}, an Academy mentor slips a concealed compact of Capitol Rat Poison down to ${recipient.name}!`,
          involvedIds: [recipient.id],
        });
      } else if (roll < 0.78) {
        recipient.treatedFood = Math.min(20, recipient.treatedFood + 2);
        recipient.treatedWater = Math.min(20, recipient.treatedWater + 2);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: recipient.location,
          text: `ACADEMY MENTOR DRONE! A rattling bronze Capitol drone lowers a bottle of clean water and dry bread rolls to ${recipient.name} in ${locName(recipient.location)}.`,
          involvedIds: [recipient.id],
        });
      } else {
        // Malfunctioning drone crash!
        pushInjury(recipient, 'drone rotor gash', 'Malfunctioning Academy Drone');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: recipient.location,
          text: `ROGUE MENTOR DRONE! Losing radio control over ${locName(recipient.location)}, a heavy Capitol supply drone spirals straight into ${recipient.name}, slashing ${getPronouns(recipient).obj} with a spinning blade!`,
          involvedIds: [recipient.id],
        });
      }
    }

    // 2. Rat Poison Scavenge (rare 0.02 per living tribute) & Use (taint puddle OR ambush a rival)
    for (const t of living) {
      if (!t.biomeState) t.biomeState = {};
      if (!t.biomeState.hg10HasRatPoison && rng() < 0.02) {
        t.biomeState.hg10HasRatPoison = true;
        logs.push({
          id: makeEntryId(),
          category: 'character',
          locationId: t.location,
          text: `Scavenging beneath cracked masonry in ${locName(t.location)}, ${t.name} uncovers a discarded tin of Capitol Rat Poison.`,
          involvedIds: [t.id],
        });
      } else if (t.biomeState.hg10HasRatPoison && rng() < 0.26) {
        const rivalsSameLoc = living.filter(
          (o) => o.id !== t.id && o.alive && o.location === t.location && (!t.teamId || o.teamId !== t.teamId)
        );
        t.biomeState.hg10HasRatPoison = false;
        if (rivalsSameLoc.length > 0 && rng() < 0.58) {
          const target = rivalsSameLoc[Math.floor(rng() * rivalsSameLoc.length)];
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: t.location,
            text: `RAT POISON SABOTAGE!! ${t.name} slips Capitol Rat Poison into ${target.name}’s scavenged water bottle in ${locName(t.location)}—${target.name} convulses and collapses!`,
            involvedIds: [t.id, target.id],
          });
          killFn(target, `poisoned with Capitol Rat Poison by ${t.name}`, t.id, logs);
        } else {
          if (!sys.hg10TaintedPuddleLocs) sys.hg10TaintedPuddleLocs = [];
          if (!sys.hg10TaintedPuddleLocs.includes(t.location)) {
            sys.hg10TaintedPuddleLocs.push(t.location);
          }
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: t.location,
            text: `${t.name} empties a vial of Capitol Rat Poison into the rainwater puddles of ${locName(t.location)}, turning them into a silent death trap!`,
            involvedIds: [t.id],
          });
        }
      }
    }

    // Check tainted puddle victims
    if ((sys.hg10TaintedPuddleLocs?.length ?? 0) > 0) {
      const puddleLoc = sys.hg10TaintedPuddleLocs![0];
      const drinkers = living.filter((t) => t.alive && t.location === puddleLoc && t.treatedWater <= 1);
      if (drinkers.length > 0 && rng() < 0.24) {
        const unlucky = drinkers[Math.floor(rng() * drinkers.length)];
        sys.hg10TaintedPuddleLocs = sys.hg10TaintedPuddleLocs!.filter((l) => l !== puddleLoc);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: puddleLoc,
          text: `TAINTED RAINWATER!! Desperate for water in ${locName(puddleLoc)}, ${unlucky.name} drinks from a rat-poisoned puddle and succumbs to lethal convulsions!`,
          involvedIds: [unlucky.id],
        });
        killFn(unlucky, 'drank from a rainwater puddle laced with Capitol Rat Poison', null, logs);
      }
    }

    // 3. Reaper's Flag Vigil (honoring fallen tributes on the Arena Floor)
    if (state.deathLog.length >= 2 && rng() < 0.22) {
      const candidate = living.find(
        (t) => t.alive && t.morality !== 'evil' && !t.biomeState?.hg10ReaperFlagHonored
      );
      if (candidate) {
        if (!candidate.biomeState) candidate.biomeState = {};
        candidate.biomeState.hg10ReaperFlagHonored = true;
        sys.hg10ReaperMorgueCount = (sys.hg10ReaperMorgueCount ?? 0) + 1;
        candidate.spotlightPopularityBonus = (candidate.spotlightPopularityBonus ?? 0) + 2;
        if (rng() < 0.35) sys.hg10DrGaulEnraged = true;
        logs.push({
          id: makeEntryId(),
          category: 'character',
          locationId: candidate.location,
          text: `THE FLAG VIGIL! Defying the Capitol cameras in ${locName(candidate.location)}, ${candidate.name} tears down a tattered Panem banner and solemnly drapes it over the fallen—provoking quiet shock in the Capitol${sys.hg10DrGaulEnraged ? ' and infuriating Head Gamemaker Dr. Gaul' : ''}!`,
          involvedIds: [candidate.id],
        });
      }
    }

    // 4. Rabies Infection (Jessup-inspired rare affliction)
    if (dayNumber >= 2 && rng() < 0.08) {
      const susceptible = living.filter((t) => t.alive && !t.biomeState?.hg10HasRabies);
      if (susceptible.length > 0 && living.filter((t) => t.biomeState?.hg10HasRabies).length === 0) {
        const victim = susceptible[Math.floor(rng() * susceptible.length)];
        if (!victim.biomeState) victim.biomeState = {};
        victim.biomeState.hg10HasRabies = true;
        victim.biomeState.hg10RabiesTurns = 3;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: victim.location,
          text: `RABIES OUTBREAK! After a feral bite in ${locName(victim.location)}, ${victim.name} begins foaming and recoiling wildly from water—driven into delirious fury (+1.5 combat) as the infection worsens!`,
          involvedIds: [victim.id],
        });
      }
    }
    for (const t of living) {
      if (t.alive && t.biomeState?.hg10HasRabies) {
        t.biomeState.hg10RabiesTurns = (t.biomeState.hg10RabiesTurns ?? 1) - 1;
        if (t.biomeState.hg10RabiesTurns <= 0) {
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `Overcome by terminal rabies delirium in ${locName(t.location)}, ${t.name} staggers violently off a shattered masonry ledge and collapses!`,
            involvedIds: [t.id],
          });
          killFn(t, 'succumbed to terminal rabies delirium in the 10th Hunger Games arena', null, logs);
        }
      }
    }

    // 5. Dr. Gaul's Rainbow Mutt Snakes!
    const currentLiving = living.filter((t) => t.alive);
    const shouldReleaseSnakes =
      !sys.hg10SnakesReleased &&
      currentLiving.length >= 2 &&
      (dayNumber >= 3 || (dayNumber >= 2 && sys.hg10DrGaulEnraged) || currentLiving.length <= Math.max(4, Math.floor(state.tributeOrder.length * 0.45)));

    if (shouldReleaseSnakes) {
      sys.hg10SnakesReleased = true;
      sys.hg10SnakesLocation = 'cornucopia';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `DR. GAUL UNLEASHES THE RAINBOW SNAKES!! A massive glass tank descends into ${locName('cornucopia')} and shatters—thousands of neon-scaled Rainbow Mutt Snakes surge across the sand, hunting every tribute whose scent they do not recognize!`,
        involvedIds: [],
      });
    } else if (sys.hg10SnakesReleased && currentLiving.length >= 2) {
      const nextLoc = allLocs[Math.floor(rng() * allLocs.length)];
      sys.hg10SnakesLocation = nextLoc;
      const inSector = currentLiving.filter((t) => t.location === nextLoc);
      if (inSector.length > 0 && rng() < (sys.hg10DrGaulEnraged ? 0.48 : 0.34)) {
        const maxTargets = sys.hg10DrGaulEnraged ? Math.min(2, inSector.length) : 1;
        const chosen = [...inSector].sort(() => rng() - 0.5).slice(0, maxTargets);
        for (const target of chosen) {
          if (!target.alive) continue;
          if (target.biomeState?.hg10HasScentToken) {
            target.spotlightPopularityBonus = (target.spotlightPopularityBonus ?? 0) + 1.5;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: nextLoc,
              text: `SCENT IMMUNITY! Dr. Gaul’s Rainbow Mutt Snakes slither straight over ${target.name}’s boots in ${locName(nextLoc)}—recognizing the perfumed Scent Token and leaving ${target.name} completely unharmed!`,
              involvedIds: [target.id],
            });
          } else if (rng() < 0.62) {
            sys.hg10SnakesKills = (sys.hg10SnakesKills ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: nextLoc,
              text: `RAINBOW VIPER STRIKE!! A writhing knot of Dr. Gaul’s Rainbow Mutt Snakes erupts from the rubble in ${locName(nextLoc)} and sinks luminous fangs into ${target.name}!`,
              involvedIds: [target.id],
            });
            killFn(target, 'bitten to death by Dr. Gaul’s Rainbow Mutt Snakes', null, logs);
          } else {
            pushInjury(target, 'rainbow viper venom bite', 'Dr. Gaul’s Rainbow Snakes');
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: nextLoc,
              text: `An iridescent Gaul viper latches onto ${target.name}’s forearm in ${locName(nextLoc)} before ${target.name} tears it off—leaving a burning venomous wound!`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }
  }

  // =========================================================================
  // 50TH HUNGER GAMES — 2ND QUARTER QUELL (SUNRISE ON THE REAPING)
  // =========================================================================
  if (biomeId === 'fiftieth_hunger_games') {
    const allLocs: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
    const locName = (l: LocationId) =>
      l === 'cornucopia'
        ? 'the Golden Cornucopia Meadow'
        : l === 'forest'
        ? 'the Enchanted Poison Woods'
        : l === 'field'
        ? 'the Volcanic Ridge & Forcefield Cliff'
        : 'the Pristine Turquoise Streams';

    // 1. Forcefield Cliff Discovery at the Volcanic Ridge ('field')
    const rimTributes = living.filter(
      (t) => t.alive && t.location === 'field' && !t.biomeState?.hg50DiscoveredForcefield
    );
    if (rimTributes.length > 0 && rng() < 0.58) {
      const scout = [...rimTributes].sort((a, b) => b.int - a.int)[0];
      if (!scout.biomeState) scout.biomeState = {};
      scout.biomeState.hg50DiscoveredForcefield = true;
      logs.push({
        id: makeEntryId(),
        category: 'character',
        locationId: 'field',
        text: `FORCEFIELD DISCOVERY! Tossing a basalt stone over the Volcanic Ridge cliff, ${scout.name} watches it snap straight back across the rim—uncovering the invisible Quarter Quell rebound forcefield!`,
        involvedIds: [scout.id],
      });
    }

    // 2. Sub-Arena Maintenance Hatch Sabotage (Haymitch / Beetee plot!)
    if (!sys.hg50SubArenaSabotaged && dayNumber >= 2 && rng() < 0.22) {
      const smartCandidate = [...living]
        .filter((t) => t.alive && t.int >= 1)
        .sort((a, b) => b.int - a.int)[0];
      if (smartCandidate) {
        if (!smartCandidate.biomeState) smartCandidate.biomeState = {};
        smartCandidate.biomeState.hg50SabotagedSubArena = true;
        sys.hg50SubArenaSabotaged = true;
        sys.hg50SabotageDisruptTurns = 3;
        smartCandidate.spotlightPopularityBonus = (smartCandidate.spotlightPopularityBonus ?? 0) + 3;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: smartCandidate.location,
          text: `SUB-ARENA SABOTAGE!! Slipping through a hidden Gamemaker maintenance hatch beneath ${locName(smartCandidate.location)}, ${smartCandidate.name} ruptures the pressurized sub-arena water main—shorting out mutt deployment pods for the next 3 phases!`,
          involvedIds: [smartCandidate.id],
        });
      }
    }

    if ((sys.hg50SabotageDisruptTurns ?? 0) > 0) {
      sys.hg50SabotageDisruptTurns = Math.max(0, (sys.hg50SabotageDisruptTurns ?? 1) - 1);
    }

    // 3. Great Volcano Pressure Build & ONE Signature Cataclysmic Eruption
    if (!sys.hg50VolcanoErupted) {
      sys.hg50VolcanoPressure = Math.min(100, (sys.hg50VolcanoPressure ?? 18) + (pageKind === 'day' ? 24 : 20));
      if (sys.hg50VolcanoPressure >= 100) {
        sys.hg50VolcanoErupted = true;
        const exposed = living.filter((t) => t.alive);
        const strikeCount = Math.min(exposed.length - 1, Math.max(1, Math.min(3, Math.ceil(exposed.length * 0.14))));
        const victims = [...exposed].sort((a, b) => a.dex - b.dex).slice(0, Math.max(0, strikeCount));
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'field',
          text: `THE GREAT VOLCANO ERUPTS!! With a deafening blast that shakes the entire 50th Hunger Games arena, molten boulders and choking pyroclastic ash rain down across every meadow and ridge!`,
          involvedIds: victims.map((v) => v.id),
        });
        for (const v of victims) {
          if (!v.alive) continue;
          if (rng() < 0.52) {
            killFn(v, 'incinerated during the eruption of the Great Volcano', null, logs);
          } else {
            pushInjury(v, 'molten ash burns', 'The Great Volcano');
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: v.location,
              text: `${v.name} dives for cover as scorching volcanic debris rains onto ${locName(v.location)}, suffering severe molten ash burns!`,
              involvedIds: [v.id],
            });
          }
        }
      } else if (sys.hg50VolcanoPressure >= 72 && rng() < 0.5) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'field',
          text: `VOLCANIC TREMOR! Deep magma rumbles beneath the Great Volcano (${sys.hg50VolcanoPressure}% pressure), sending dark ash plumes curling over the pastel sky.`,
          involvedIds: [],
        });
      }
    }

    // 4. Quarter Quell Mutts (Golden Carnivorous Squirrels, Fluffy Pink Razor-Beak Birds, Candy-Winged Butterflies)
    const currentLiving = living.filter((t) => t.alive);
    if (currentLiving.length >= 2 && (sys.hg50SabotageDisruptTurns ?? 0) === 0 && rng() < 0.44) {
      const muttLoc = allLocs[Math.floor(rng() * allLocs.length)];
      const kinds: Array<'squirrels' | 'pink_birds' | 'butterflies'> = ['squirrels', 'pink_birds', 'butterflies'];
      const kind = kinds[Math.floor(rng() * kinds.length)];
      sys.hg50MuttSwarmLoc = muttLoc;
      sys.hg50MuttSwarmKind = kind;
      const targets = currentLiving.filter((t) => t.location === muttLoc);
      if (targets.length > 0) {
        const prey = targets[Math.floor(rng() * targets.length)];
        if (kind === 'squirrels') {
          if (rng() < 0.45) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: muttLoc,
              text: `GOLDEN CARNIVOROUS SQUIRRELS!! A chittering golden tide of Quarter Quell squirrels pours down upon ${prey.name} in ${locName(muttLoc)}, overwhelming ${getPronouns(prey).obj} in seconds!`,
              involvedIds: [prey.id],
            });
            killFn(prey, 'overwhelmed by Golden Carnivorous Squirrels', null, logs);
          } else {
            pushInjury(prey, 'carnivorous squirrel bites', 'Golden Carnivorous Squirrels');
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: muttLoc,
              text: `GOLDEN CARNIVOROUS SQUIRRELS! ${prey.name} battles through a vicious swarm of Golden Carnivorous Squirrels in ${locName(muttLoc)}, escaping with deep bleeding bites!`,
              involvedIds: [prey.id],
            });
          }
        } else if (kind === 'pink_birds') {
          if (rng() < 0.42) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: muttLoc,
              text: `FLUFFY PINK RAZOR-BEAK BIRDS!! Diving out of the pastel clouds over ${locName(muttLoc)}, a shrieking flock of Fluffy Pink Razor-Beak Birds skewers ${prey.name}!`,
              involvedIds: [prey.id],
            });
            killFn(prey, 'skewered by Fluffy Pink Razor-Beak Birds', null, logs);
          } else {
            pushInjury(prey, 'razor-beak puncture', 'Fluffy Pink Razor-Beak Birds');
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: muttLoc,
              text: `FLUFFY PINK RAZOR-BEAK BIRDS! Swooping across ${locName(muttLoc)}, a flock of Fluffy Pink Razor-Beak Birds slices into ${prey.name} before ${prey.name} dives under cover!`,
              involvedIds: [prey.id],
            });
          }
        } else {
          pushInjury(prey, 'candy-winged butterfly stings', 'Candy-Winged Butterflies');
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: muttLoc,
            text: `CANDY-WINGED BUTTERFLIES! A dazzling cloud of pastel butterflies descends on ${prey.name} in ${locName(muttLoc)}, unleashing venomous stings across ${getPronouns(prey).poss} arms!`,
            involvedIds: [prey.id],
          });
        }
      }
    }
  }

  return logs;
}
