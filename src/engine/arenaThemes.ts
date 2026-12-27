import {
  ArenaThemeId,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  LocationId,
} from './types';
import { EXTRA_ARENA_THEMES } from './extraArenaThemes';
import {
  ALL_MEGA_BIOMES,
  MEGA_ARENA_THEMES,
  MEGA_ARMOR_OVERRIDES,
  MEGA_WEAPON_OVERRIDES,
} from './biomes';
import { rollHaloArmorId, rollHaloWeaponId } from './haloCatalog';

export type BiomeLocationIconId =
  | 'cornucopia'
  | 'trees'
  | 'wheat'
  | 'waves'
  | 'compass'
  | 'mountain'
  | 'sun'
  | 'droplets'
  | 'sparkles'
  | 'snowflake'
  | 'ice'
  | 'leaf'
  | 'canopy'
  | 'marsh'
  | 'landmark'
  | 'building'
  | 'rubble'
  | 'ship'
  | 'anchor'
  | 'lock'
  | 'train'
  | 'camera'
  | 'wrench'
  | 'utensils'
  | 'flame'
  | 'skull'
  | 'castle'
  | 'rocket'
  | 'zap'
  | 'flask'
  | 'shield'
  | 'eye'
  | 'cpu'
  | 'gamepad'
  | 'radio'
  | 'clapperboard'
  | 'tent'
  | 'music'
  | 'ghost'
  | 'siren'
  | 'crosshair'
  | 'atom'
  | 'crown'
  | 'wind'
  | 'gift'
  | 'home'
  | 'hexagon'
  | 'factory'
  | 'footprints'
  | 'swords'
  | 'microscope';

export interface BiomeAreaEventDef {
  id: Exclude<GamemakerForcedEvent, 'feast'>;
  loc: 'forest' | 'lake' | 'field';
  eventName: string;
  bannerKey: string;
  effectKind:
    | 'fire'
    | 'mutts'
    | 'acid_fog'
    | 'tidal'
    | 'dust'
    | 'tornado'
    | 'avalanche'
    | 'collapse'
    | 'swarm'
    | 'blizzard'
    | 'spores'
    | 'vines'
    | 'arc_storm'
    | 'crevasse'
    | 'sinkhole'
    | 'mirage_brine'
    | 'glass_lightning'
    | 'aurora'
    | 'cryo_geyser'
    | 'piranha_flood'
    | 'ant_swarm'
    | 'glass_storm'
    | 'drones';
  verbDeath: string;
  failDetail: (victimName: string, poss: string) => string;
  introText: string;
  injuryKind: 'str_check' | 'valley_fever' | 'hypothermia' | 'claw_gash' | 'burn' | 'blunt' | 'poison';
  injuryText?: (victimName: string, poss: string, part: string, locLabel: string) => string;
  escapeText: (victimName: string, locLabel: string) => string;
  strPassText?: (victimName: string, locLabel: string) => string;
  strFailText?: (victimName: string, poss: string) => string;
  strFailCause?: string;
  secondaryEffect?:
    | 'dehydration'
    | 'sand_bury'
    | 'alkali_scald'
    | 'scorpion_venom'
    | 'sinkhole_pull'
    | 'mirage_brine'
    | 'glass_shrapnel'
    | 'avalanche_crush'
    | 'hypothermia_chill'
    | 'ice_plunge'
    | 'blizzard_douse'
    | 'crevasse_split'
    | 'aurora_emp'
    | 'cryo_scald'
    | 'spore_poison'
    | 'monsoon_wash'
    | 'fever_miasma'
    | 'vine_snare'
    | 'piranha_frenzy'
    | 'ant_swarm'
    | 'ruins_salvage'
    | 'smog_corrode'
    | 'arc_shock'
    | 'cave_in'
    | 'glass_downdraft'
    | 'drone_sweep';
}

export interface BiomeFinalEventDef {
  id: GamemakerForcedFinalEvent;
  title: string;
  bannerKey: string;
  intro: string;
  failText: string;
  cause: string;
  useStr: boolean;
  /** Whether fighting on the Cornucopia can knock/slip tributes off into a fatal surrounding hazard */
  hasEdgeHazard?: boolean;
  /** Noun phrase describing the hazard surrounding the Cornucopia (e.g. 'the burrowing sandworm mutts') */
  edgeHazardNoun?: string;
  /** Outcome clause when knocked or slipping into the hazard (e.g. 'where the writhing strangler vines drag them under') */
  edgeHazardSlipTail?: (victimName: string, objPronoun: string, cornucopiaLabel: string) => string;
  /** Cause-of-death noun phrase (e.g. 'the burrowing sandworm mutts') */
  edgeHazardCauseNoun?: string;
  /** Whether fallen tributes can be mercy-killed from atop the Cornucopia */
  mercyKillEnabled?: boolean;
  /** Label used in the mercy-kill chronicle line ("crying out in agony among <label>") */
  mercyKillHazardLabel?: string;
}

export interface BiomeGameSpecies {
  singular: string;
  plural: string;
  article: string;
  lbs: 60 | 4 | 5;
}

export interface BiomeSnakeDef {
  name: string;
  encounterIntro: string;
  deathCause: string;
  ambushStyle?: 'venom' | 'sting' | 'bleed' | 'disease';
}

export interface BiomeFighterWildlifeDef {
  name: string;
  encounterVerb: string;
  deathCause: string;
  meatLbs: number;
  combatScore?: number;
  specialTrait?: 'constrict' | 'pounce' | 'frost_bite';
}

export interface ArenaThemeDef {
  id: ArenaThemeId;
  name: string;
  tagline: string;
  description: string;
  locationLabels: Record<LocationId, string>;
  locationNarrativeLabels: Record<LocationId, string>;
  locationDescriptions: Record<LocationId, string>;
  locationIcons: Record<LocationId, BiomeLocationIconId>;
  locationBannerKeys: Record<LocationId, string>;
  terrain: {
    climbFeatureNoun: string; // e.g., 'tall tree', 'sandstone ledge', 'banyan canopy', 'rusted fire escape'
    climbActionVerb: string; // e.g., 'climbs high into a tall tree'
    perchSpotPhrase: string; // e.g., 'perched among the branches', 'perched on the rusted fire escape'
    perchInPhrase: string; // e.g., 'in the tree', 'on the sandstone ledge'
    perchUpPhrase: string; // e.g., 'up in the tree', 'up on the fire escape'
    perchBelowPhrase: string; // e.g., 'beneath the branches', 'below the fire escape'
    perchWatchTarget: string; // e.g., 'the branches', 'the fire escape above'
    bluntImpactProp: string; // e.g., 'a tree trunk', 'a cracked concrete pillar'
    scavengeStashSpot: string; // e.g., 'beneath a fallen log', 'inside a cracked concrete alcove'
    scavengeWeaponSpot: string; // e.g., 'beneath fallen branches', 'amid shattered rebar and rubble'
    stealthBonus: number; // additive camouflage/escape bonus (-0.08..+0.10)
    sponsorPriority: 'balanced' | 'water' | 'warmth' | 'antidote' | 'armor_med';
    craftingNote: string;
  };
  accentHex: string;
  dayOverlayTint: string;
  nightOverlayTint: string;
  randomEncounterMultiplier: number;
  predatorEncounterWeightMultiplier: number;
  weatherMultipliers: {
    rain: number;
    heatwave: number;
    freezing: number;
    fog: number;
  };
  scarcity: {
    foodHuntMultiplier: number;
    waterSearchMultiplier: number;
    lakeWaterSource: string;
    otherWaterSource: string;
    /** Controls whether tributes hunt wildlife ('standard'), scavenge rations/pantries ('scavenge'), or have automated/abundant sustenance ('abundant_automated') */
    needsMode?: 'standard' | 'scavenge' | 'abundant_automated';
  };
  huntingGame: {
    large: BiomeGameSpecies;
    small: BiomeGameSpecies;
    bird: BiomeGameSpecies;
    largeVariants?: BiomeGameSpecies[];
    smallVariants?: BiomeGameSpecies[];
    birdVariants?: BiomeGameSpecies[];
  };
  hostileWildlife: {
    snake: BiomeSnakeDef;
    boar: BiomeFighterWildlifeDef;
    bear: BiomeFighterWildlifeDef;
    bloodMoonApex: {
      name: string;
      plural: string;
      bloodCrazedLabel: string;
      leapIntro: string;
      deathCause: string;
      fleeDeathCause: string;
      woundVerb: string;
      meatLbs: number;
      combatScore: number;
    };
    snakes?: BiomeSnakeDef[];
    boars?: BiomeFighterWildlifeDef[];
    bears?: BiomeFighterWildlifeDef[];
  };
  hazards: {
    quicksandName: string;
    quicksandDeathCause: string;
    trackerJackersName: string;
    jabberJaysName: string;
    poisonBerriesName: string;
    poisonShortName: string;
    edibleForageName: string;
    suspiciousForageName: string;
    gamemakerLabels?: {
      snake?: string;
      quicksand?: string;
      trackerJackers?: string;
      jabberJays?: string;
      poisonBerries?: string;
    };
    memorialOfferings: {
      scatter: string;
      cover: string;
      wreath: string;
    };
    disabledHazards?: ('poison_berries' | 'jabber_jays' | 'quicksand' | 'tracker_jackers' | 'snake')[];
  };
  arenaEvents: Record<'forest' | 'lake' | 'field', BiomeAreaEventDef[]>;
  finalEvents: BiomeFinalEventDef[];
  uniqueMechanics?: BiomeUniqueMechanics;
}

export interface BiomeUniqueMechanics {
  /** Craftable INT 2+ item unique to this biome */
  craftable: {
    itemName: string;
    bonusType: 'combat_edge' | 'weather_shield' | 'stealth_cloak' | 'antidote_kit' | 'hazard_ward';
    bonusSummary: string;
    craftLog: (tributeName: string, poss: string) => string;
  };
  /** Signature passive biome twist evaluated in simulation */
  passiveTwist?: {
    id:
      | 'freezing_chill'
      | 'heat_drain'
      | 'electric_armor_shock'
      | 'toxic_infection'
      | 'low_gravity_leap'
      | 'sanctity_madness'
      | 'high_lethality_firearms'
      | 'arcane_surge'
      | 'undead_dread'
      | 'bounty_sponsors'
      | 'sugar_rush'
      | 'clockwork_pulse'
      | 'salt_dehydration';
    label: string;
  };
  /** Mechanics Guide documentation fields */
  guideSummary: {
    crafting: string;
    weatherAndTwists: string;
    specialNotes: string;
  };
}

const BASE_ARENA_THEMES: Record<
  'classic' | 'desert' | 'tundra' | 'jungle' | 'ruins',
  ArenaThemeDef
> = {
  classic: {
    id: 'classic',
    name: 'Classic Temperate Arena',
    tagline: 'Forests, meadows, and clear waters',
    description:
      'The traditional balanced Capitol arena featuring dense pine woods, open fields, a central Cornucopia clearing, and a broad lake.',
    locationLabels: {
      cornucopia: 'The Cornucopia',
      forest: 'The Forest',
      field: 'The Field',
      lake: 'The Lake',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Cornucopia',
      forest: 'the Forest',
      field: 'the Field',
      lake: 'the Lake',
    },
    locationDescriptions: {
      cornucopia: 'Central clearing & supply hub',
      forest: 'Dense timber & wild game',
      field: 'Open grasslands & traps',
      lake: 'Freshwater shore & reeds',
    },
    locationIcons: {
      cornucopia: 'cornucopia',
      forest: 'trees',
      field: 'wheat',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'cornucopia_day',
      forest: 'forest_day',
      field: 'field_day',
      lake: 'lake_day',
    },
    terrain: {
      climbFeatureNoun: 'tall tree',
      climbActionVerb: 'climbs high into a tall tree',
      perchSpotPhrase: 'perched among the branches',
      perchInPhrase: 'in the tree',
      perchUpPhrase: 'up in the tree',
      perchBelowPhrase: 'beneath the branches',
      perchWatchTarget: 'the branches',
      bluntImpactProp: 'a tree trunk',
      scavengeStashSpot: 'beneath a fallen log',
      scavengeWeaponSpot: 'beneath fallen branches',
      stealthBonus: 0,
      sponsorPriority: 'balanced',
      craftingNote: 'Standard woodland weapons & snares',
    },
    accentHex: '#D4A843',
    dayOverlayTint: 'rgba(0,0,0,0)',
    nightOverlayTint: 'rgba(0,0,0,0)',
    randomEncounterMultiplier: 1.0,
    predatorEncounterWeightMultiplier: 1.0,
    weatherMultipliers: { rain: 1, heatwave: 1, freezing: 1, fog: 1 },
    scarcity: {
      foodHuntMultiplier: 1.0,
      waterSearchMultiplier: 1.0,
      lakeWaterSource: 'the lake',
      otherWaterSource: 'a nearby stream',
    },
    huntingGame: {
      large: { singular: 'deer', plural: 'deer', article: 'a', lbs: 60 },
      small: { singular: 'wild rabbit', plural: 'rabbits', article: 'a', lbs: 4 },
      bird: { singular: 'groosling', plural: 'grooslings', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'white-tailed deer', plural: 'white-tailed deer', article: 'a', lbs: 60 },
        { singular: 'forest stag', plural: 'forest stags', article: 'a', lbs: 60 },
        { singular: 'wild elk', plural: 'wild elk', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'wild rabbit', plural: 'wild rabbits', article: 'a', lbs: 4 },
        { singular: 'forest squirrel', plural: 'forest squirrels', article: 'a', lbs: 4 },
        { singular: 'meadow hare', plural: 'meadow hares', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'groosling', plural: 'grooslings', article: 'a', lbs: 5 },
        { singular: 'wild turkey', plural: 'wild turkeys', article: 'a', lbs: 5 },
        { singular: 'ring-necked pheasant', plural: 'ring-necked pheasants', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'venomous snake',
        encounterIntro: 'a venomous snake coiled in the brush',
        deathCause: 'bitten by a venomous snake',
      },
      boar: {
        name: 'wild boar',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a wild boar',
        meatLbs: 80,
        combatScore: 3,
      },
      bear: {
        name: 'massive bear',
        encounterVerb: 'swipes',
        deathCause: 'mauled to death by a bear',
        meatLbs: 120,
        combatScore: 15,
      },
      snakes: [
        {
          name: 'timber rattlesnake',
          encounterIntro: 'a timber rattlesnake coiled beneath the roots',
          deathCause: 'bitten by a timber rattlesnake',
        },
        {
          name: 'copperhead viper',
          encounterIntro: 'a copperhead viper hidden in the leaf litter',
          deathCause: 'bitten by a copperhead viper',
        },
        {
          name: 'venomous water moccasin',
          encounterIntro: 'a venomous water moccasin lunging from the reeds',
          deathCause: 'bitten by a venomous water moccasin',
        },
      ],
      boars: [
        {
          name: 'wild boar',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a wild boar',
          meatLbs: 80,
          combatScore: 3,
        },
        {
          name: 'starving timber wolf',
          encounterVerb: 'mauls',
          deathCause: 'torn apart by a starving timber wolf',
          meatLbs: 65,
          combatScore: 4,
        },
        {
          name: 'rabid mountain badger',
          encounterVerb: 'slashes',
          deathCause: 'savaged to death by a rabid mountain badger',
          meatLbs: 45,
          combatScore: 3,
        },
      ],
      bears: [
        {
          name: 'massive grizzly bear',
          encounterVerb: 'swipes',
          deathCause: 'mauled to death by a grizzly bear',
          meatLbs: 120,
          combatScore: 15,
        },
        {
          name: 'stalking mountain lion',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a mountain lion',
          meatLbs: 95,
          combatScore: 13,
        },
        {
          name: 'charging bull elk',
          encounterVerb: 'gores',
          deathCause: 'trampled and gored by a charging bull elk',
          meatLbs: 130,
          combatScore: 12,
        },
      ],
      bloodMoonApex: {
        name: 'dire wolf',
        plural: 'dire wolves',
        bloodCrazedLabel: 'blood-crazed dire wolf',
        leapIntro: 'a snarling dire wolf leaps from the shadows',
        deathCause: 'torn apart by a dire wolf',
        fleeDeathCause: 'torn apart by a dire wolf while trying to flee',
        woundVerb: 'sinks its fangs into',
        meatLbs: 65,
        combatScore: 8,
      },
    },
    hazards: {
      quicksandName: 'quicksand',
      quicksandDeathCause: 'swallowed by quicksand',
      trackerJackersName: 'tracker jackers',
      jabberJaysName: 'jabber jays',
      poisonBerriesName: 'nightlock berries',
      poisonShortName: 'nightlock',
      edibleForageName: 'safe wild berries',
      suspiciousForageName: 'suspicious, dark berries',
      memorialOfferings: {
        scatter: 'wildflowers',
        cover: 'leaves and pine boughs',
        wreath: 'a wreath of wildflowers',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Fire Storm',
          bannerKey: 'fire_storm',
          effectKind: 'fire',
          verbDeath: 'burned to death in a fire storm',
          introText: 'Gamemakers unleash a sudden Fire Storm across the Forest!',
          failDetail: (n) => `${n} fails to outrun the fire storm and is consumed by the flames.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} escapes ${loc} with severe fire burns across ${p} ${part}.`,
          escapeText: (n, loc) => `${n} sprints out of ${loc} completely unharmed.`,
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Monkey Mutt Attack',
          bannerKey: 'monkey_mutts',
          effectKind: 'mutts',
          verbDeath: 'torn apart by monkey mutts',
          introText: 'Gamemakers unleash a vicious Monkey Mutt Attack across the Forest!',
          failDetail: (n) =>
            `${n} fails to outrun the snarling monkey mutts and is torn apart in the forest.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} fights past the monkey mutts and escapes ${loc}, but suffers a vicious bite and claw wound across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} outruns the surging monkey mutts and escapes ${loc} completely unharmed.`,
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Acidic Fog',
          bannerKey: 'acidic_fog',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved in corrosive acidic fog',
          introText: 'Gamemakers unleash a sudden Acidic Fog across the Lake!',
          failDetail: (n) => `${n} fails to outrun the acidic fog and is dissolved by the toxic mist.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} escapes ${loc} with severe chemical burns across ${p} ${part}.`,
          escapeText: (n, loc) => `${n} sprints out of ${loc} completely unharmed.`,
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Tidal Wave',
          bannerKey: 'tidal_wave',
          effectKind: 'tidal',
          verbDeath: 'swept under and drowned by a tidal wave',
          introText: 'Gamemakers trigger a massive Tidal Wave crashing across the Lake!',
          failDetail: (n) =>
            `${n} fails to outrun the towering tidal wave and is swept under and drowned.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} is hit by the tail end of the tidal wave, but fights the surge without being pulled under and scrambles out of ${loc} unharmed.`,
          strFailText: (n) =>
            `${n} is slammed by the surging tidal wave and cannot resist the undertow, getting pulled under and drowned.`,
          strFailCause: 'pulled under and drowned by a tidal wave',
          escapeText: (n, loc) =>
            `${n} outruns the crashing tidal wave and sprints clear of ${loc} completely unharmed.`,
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Dust Storm',
          bannerKey: 'dust_storm',
          effectKind: 'dust',
          verbDeath: 'suffocated in a choking dust storm',
          introText: 'Gamemakers unleash a sudden Dust Storm across the Field!',
          failDetail: (n) =>
            `${n} fails to outrun the dust storm and suffocates in the blinding storm.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) => `${n} sprints out of ${loc} completely unharmed.`,
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Tornado',
          bannerKey: 'tornado',
          effectKind: 'tornado',
          verbDeath: 'swept away and killed by a tornado',
          introText: 'Gamemakers unleash a monstrous Tornado tearing across the Field!',
          failDetail: (n, p) =>
            `${n} fails to outrun the howling tornado and is violently swept into the funnel to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Caught at the edge of the vortex, ${n} braces hard, resists the pull of the tornado, and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Caught by the tornado's suction, ${n} cannot resist the pull of the winds and is hurled to ${p} death.`,
          strFailCause: 'pulled into a tornado and killed',
          escapeText: (n, loc) =>
            `${n} outruns the howling tornado and sprints out of ${loc} completely unharmed.`,
        },
      ],
    },
    finalEvents: [
      {
        id: 'mutts',
        title: 'Mutts Unleashed',
        bannerKey: 'mutts',
        intro:
          'Packs of vicious Capitol muttations storm out of the treeline, forcing every surviving tribute onto the Cornucopia!',
        failText: 'is mauled to death by the mutts',
        cause: 'mauled to death by Capitol mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the pack of mutts',
        edgeHazardCauseNoun: 'the mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the pack of mutts',
      },
      {
        id: 'lizard_mutts',
        title: 'Lizard Mutts',
        bannerKey: 'lizard_mutts',
        intro:
          'A hissing pack of pale, razor-clawed lizard mutts surges out of the shadows, forcing every surviving tribute onto the Cornucopia!',
        failText: 'is torn apart by the lizard mutts',
        cause: 'torn apart by Capitol lizard mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the hissing pack of lizard mutts',
        edgeHazardCauseNoun: 'the lizard mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the pack of lizard mutts',
      },
      {
        id: 'dome',
        title: 'Shrinking Barrier Dome',
        bannerKey: 'dome',
        intro:
          'The arena forcefield begins collapsing inward at lethal speed, driving all remaining tributes toward the Cornucopia!',
        failText: 'is caught by the shrinking dome and disintegrated',
        cause: 'disintegrated by the shrinking arena dome',
        useStr: false,
      },
      {
        id: 'flood',
        title: 'Flooded Arena',
        bannerKey: 'flood',
        intro:
          'Torrential floodwaters surge across the arena lowlands, swarming with carnivorous piranha-like fish as tributes scramble to the top of the Cornucopia!',
        failText: 'is dragged under and devoured by carnivorous fish',
        cause: 'eaten by carnivorous fish in the flooded arena',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the flooded water swarming with carnivorous fish',
        edgeHazardCauseNoun: 'the flooded water with the fish',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the swarm of carnivorous fish',
      },
      {
        id: 'birds',
        title: 'Carnivorous Bird Swarm',
        bannerKey: 'birds',
        intro:
          'A darkening cloud of flesh-eating birds blankets the arena, avoiding only the Cornucopia clearing!',
        failText: 'is torn apart by the swarm of carnivorous birds',
        cause: 'devoured by a swarm of carnivorous birds',
        useStr: false,
      },
      {
        id: 'blizzard',
        title: 'Sudden Blizzard',
        bannerKey: 'blizzard',
        intro:
          'An Arctic whiteout freezes the outer regions while a radiant heat field warms only the Cornucopia center!',
        failText: 'collapses in the snow and freezes to death',
        cause: 'froze to death in the final blizzard',
        useStr: true,
      },
    ],
  },

  desert: {
    id: 'desert',
    name: 'Scorching Desert Wasteland',
    tagline: 'Red canyons, alkali flats, and blistering heat',
    description:
      'An unforgiving sun-bleached canyon basin where water and game are scarce, heatwaves strike twice as often, and sandstorms scour the dunes.',
    locationLabels: {
      cornucopia: 'Sun-Bleached Cornucopia',
      forest: 'Red Rock Canyon',
      field: 'The Alkali Flats',
      lake: 'Mirage Oasis',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Sun-Bleached Cornucopia',
      forest: 'Red Rock Canyon',
      field: 'the Alkali Flats',
      lake: 'Mirage Oasis',
    },
    locationDescriptions: {
      cornucopia: 'Scorched plaza & rusted cache',
      forest: 'Jagged sandstone gorges & ambush ledges',
      field: 'Cracked salt flats & desert dunes',
      lake: 'Scarce turquoise oasis & palm shade',
    },
    locationIcons: {
      cornucopia: 'compass',
      forest: 'mountain',
      field: 'sun',
      lake: 'droplets',
    },
    locationBannerKeys: {
      cornucopia: 'theme_desert',
      forest: 'desert_canyon',
      field: 'desert_dunes',
      lake: 'desert_oasis',
    },
    terrain: {
      climbFeatureNoun: 'high sandstone ledge',
      climbActionVerb: 'scales a sheer sandstone canyon ledge',
      perchSpotPhrase: 'perched atop the sandstone ledge',
      perchInPhrase: 'on the sandstone ledge',
      perchUpPhrase: 'up on the sandstone ledge',
      perchBelowPhrase: 'below the canyon ledge',
      perchWatchTarget: 'the sandstone ledge above',
      bluntImpactProp: 'a jagged canyon boulder',
      scavengeStashSpot: 'beneath a windswept sandstone overhang',
      scavengeWeaponSpot: 'beneath cracked sandstone rubble',
      stealthBonus: -0.08,
      sponsorPriority: 'water',
      craftingNote: 'Solar water-catch tarps condense drinking water on dry days',
    },
    accentHex: '#E07A38',
    dayOverlayTint: 'rgba(180, 92, 24, 0.18)',
    nightOverlayTint: 'rgba(68, 28, 16, 0.24)',
    randomEncounterMultiplier: 1.0,
    predatorEncounterWeightMultiplier: 1.15,
    weatherMultipliers: { rain: 0.35, heatwave: 2.2, freezing: 1.3, fog: 0.4 },
    scarcity: {
      foodHuntMultiplier: 0.78,
      waterSearchMultiplier: 0.55,
      lakeWaterSource: 'Mirage Oasis',
      otherWaterSource: 'a shallow canyon seep',
    },
    huntingGame: {
      large: { singular: 'desert oryx', plural: 'desert oryx', article: 'a', lbs: 60 },
      small: { singular: 'jackrabbit', plural: 'jackrabbits', article: 'a', lbs: 4 },
      bird: { singular: 'roadrunner', plural: 'roadrunners', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'desert oryx', plural: 'desert oryx', article: 'a', lbs: 60 },
        { singular: 'bighorn sheep', plural: 'bighorn sheep', article: 'a', lbs: 60 },
        { singular: 'pronghorn antelope', plural: 'pronghorn antelope', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'jackrabbit', plural: 'jackrabbits', article: 'a', lbs: 4 },
        { singular: 'desert tortoise', plural: 'desert tortoises', article: 'a', lbs: 4 },
        { singular: 'canyon chuckwalla', plural: 'canyon chuckwallas', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'roadrunner', plural: 'roadrunners', article: 'a', lbs: 5 },
        { singular: 'desert quail', plural: 'desert quail', article: 'a', lbs: 5 },
        { singular: 'canyon dove', plural: 'canyon doves', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'giant emperor scorpion',
        encounterIntro: 'a giant emperor scorpion darting from beneath a sandstone ledge',
        deathCause: 'stung to death by a giant emperor scorpion',
        ambushStyle: 'sting',
      },
      boar: {
        name: 'desert javelina',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a desert javelina',
        meatLbs: 80,
        combatScore: 3,
      },
      bear: {
        name: 'canyon cougar',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a canyon cougar',
        meatLbs: 110,
        combatScore: 14,
        specialTrait: 'pounce',
      },
      snakes: [
        {
          name: 'sidewinder viper',
          encounterIntro: 'a horned sidewinder viper buried in the warm sand',
          deathCause: 'bitten by a sidewinder viper',
          ambushStyle: 'venom',
        },
        {
          name: 'giant emperor scorpion',
          encounterIntro: 'a giant emperor scorpion darting from beneath a sandstone ledge',
          deathCause: 'stung to death by a giant emperor scorpion',
          ambushStyle: 'sting',
        },
        {
          name: 'venomous Gila monster',
          encounterIntro: 'a thick-scaled venomous Gila monster lunging from beneath a creosote bush',
          deathCause: 'bitten by a venomous Gila monster',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'desert javelina',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a desert javelina',
          meatLbs: 75,
          combatScore: 3,
        },
        {
          name: 'snarling canyon coyote',
          encounterVerb: 'mauls',
          deathCause: 'torn apart by a snarling canyon coyote',
          meatLbs: 55,
          combatScore: 3,
        },
        {
          name: 'feral desert hyena-mutt',
          encounterVerb: 'clamps down on',
          deathCause: 'mauled to death by a feral desert hyena-mutt',
          meatLbs: 70,
          combatScore: 4,
        },
      ],
      bears: [
        {
          name: 'canyon cougar',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a canyon cougar',
          meatLbs: 105,
          combatScore: 14,
          specialTrait: 'pounce',
        },
        {
          name: 'giant rock monitor lizard',
          encounterVerb: 'slashes',
          deathCause: 'torn apart by a giant rock monitor lizard',
          meatLbs: 110,
          combatScore: 13,
        },
        {
          name: 'dune-stalker lion',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a dune-stalker lion',
          meatLbs: 120,
          combatScore: 15,
          specialTrait: 'pounce',
        },
      ],
      bloodMoonApex: {
        name: 'dire jackal',
        plural: 'dire jackals',
        bloodCrazedLabel: 'blood-crazed dire jackal',
        leapIntro: 'a snarling dire jackal lunges from the crimson dune shadows',
        deathCause: 'torn apart by a dire jackal',
        fleeDeathCause: 'torn apart by a dire jackal while trying to flee',
        woundVerb: 'sinks its jagged fangs into',
        meatLbs: 65,
        combatScore: 8,
      },
    },
    hazards: {
      quicksandName: 'unstable canyon shale slide',
      quicksandDeathCause: 'crushed beneath a collapsing canyon shale slide',
      trackerJackersName: 'blinding alkali dust devil',
      jabberJaysName: 'blistering heat mirage',
      poisonBerriesName: 'alkali cactus seeds',
      poisonShortName: 'alkali',
      edibleForageName: 'ripe prickly-pear cactus fruit',
      suspiciousForageName: 'pale, bitter desert fruit',
      gamemakerLabels: {
        snake: 'Desert Ambush Predator (Scorpion / Sidewinder / Gila)',
        quicksand: 'Unstable Canyon Shale Slide (Rockfall Hazard)',
        trackerJackers: 'Blinding Alkali Dust Devil (Sand Vortex)',
        jabberJays: 'Blistering Heat Mirage (Heat Delirium)',
        poisonBerries: 'Caustic Alkali Brine Seep (Toxic Water Trap)',
      },
      memorialOfferings: {
        scatter: 'dried desert sage and red sand',
        cover: 'desert sagebrush and smooth sandstone pebbles',
        wreath: 'a bundle of wild desert sage',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Solar Flare Inferno',
          bannerKey: 'desert_solar_flare',
          effectKind: 'fire',
          verbDeath: 'incinerated in a canyon solar flare inferno',
          introText:
            'Gamemakers align orbital reflectors over Red Rock Canyon, focusing a blinding Solar Flare Inferno down the sandstone walls!',
          failDetail: (n) =>
            `${n} cannot escape the superheated sandstone gorge and is scorched alive.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles out of ${loc} with blistering solar burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} dives through a shaded cleft and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'dehydration',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Scorpion Mutt Swarm',
          bannerKey: 'desert_scorpions',
          effectKind: 'swarm',
          verbDeath: 'stung to death by giant armored scorpion mutts',
          introText:
            'Gamemakers open subterranean vents in Red Rock Canyon, releasing a chittering Scorpion Mutt Swarm!',
          failDetail: (n) =>
            `${n} is overrun by armored scorpion mutts and stung fatally among the boulders.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} hacks through the scorpion mutts and flees ${loc}, suffering a venomous pincer slash across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults across the canyon ledges and outruns the scorpion mutts out of ${loc} unharmed.`,
          secondaryEffect: 'scorpion_venom',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Boiling Alkali Geysers',
          bannerKey: 'desert_geyser',
          effectKind: 'acid_fog',
          verbDeath: 'scalded and dissolved by boiling alkali geysers',
          introText:
            'Gamemakers superheat the mineral vents beneath Mirage Oasis, sending Boiling Alkali Geysers and caustic steam erupting over the shore!',
          failDetail: (n) =>
            `${n} is engulfed by the scalding alkali blast and collapses along the oasis shore.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} flees ${loc} with raw alkali steam burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} bolts upwind from the scalding geysers and escapes ${loc} unharmed.`,
          secondaryEffect: 'alkali_scald',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Mirage Oasis Poisoning',
          bannerKey: 'desert_mirage_oasis',
          effectKind: 'mirage_brine',
          verbDeath: 'poisoned by toxic fumes and tainted water at Mirage Oasis',
          introText:
            'Gamemakers pump odorless mineral neurotoxin and shimmering hallucinogenic vapor into Mirage Oasis, turning the desert’s lone sanctuary into a Mirage Oasis Poisoning trap!',
          failDetail: (n) =>
            `${n} inhales the sweet-scented alkali neurotoxin rising off Mirage Oasis and collapses fatally on the shore.`,
          injuryKind: 'poison',
          injuryText: (n, p, _part, loc) =>
            `${n} staggers away from ${loc} violently poisoned by the shimmering oasis neurotoxin burning through ${p} bloodstream.`,
          escapeText: (n, loc) =>
            `${n} spots dead birds along the waterline just in time and sprints upwind from ${loc} unharmed.`,
          secondaryEffect: 'mirage_brine',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Obsidian Sandstorm',
          bannerKey: 'desert_sandstorm',
          effectKind: 'dust',
          verbDeath: 'flayed and buried in a blinding obsidian sandstorm',
          introText:
            'Gamemakers unleash a roaring Obsidian Sandstorm across the Alkali Flats, burying camps and erasing the horizon in a wall of scorching grit!',
          failDetail: (n) =>
            `${n} loses all sense of direction in the howling haboob and suffocates beneath the drifting dunes.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) =>
            `${n} wraps cloth tightly over their face and sprints clear of ${loc} completely unharmed.`,
          secondaryEffect: 'sand_bury',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Sinking Dune Sinkhole',
          bannerKey: 'desert_sinkhole',
          effectKind: 'sinkhole',
          verbDeath: 'dragged beneath the dunes by a collapsing sinkhole vortex',
          introText:
            'Gamemakers liquefy the salt crust across the Alkali Flats, tearing open a cavernous Sinking Dune Sinkhole!',
          failDetail: (n, p) =>
            `${n} cannot outrun the crumbling sand funnel and is dragged under to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Bracing against a buried sandstone shelf, ${n} resists the shifting sand pull and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Pulled off the cracking salt crust, ${n} vanishes beneath the churning sand to ${p} death.`,
          strFailCause: 'buried alive in a desert sinkhole vortex',
          escapeText: (n, loc) =>
            `${n} leaps clear of the collapsing dunes and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'sinkhole_pull',
        },
        {
          id: 'glass_lightning',
          loc: 'field',
          eventName: 'Glass-Lightning Dry Storm',
          bannerKey: 'desert_glass_lightning',
          effectKind: 'glass_lightning',
          verbDeath: 'struck down and impaled by molten glass lightning shards',
          introText:
            'Gamemakers supercharge dry storm clouds above the Alkali Flats, unleashing a violet Glass-Lightning Dry Storm that fuses the dunes into exploding spears of molten fulgurite glass!',
          failDetail: (n) =>
            `${n} is caught in a blinding violet strike as exploding shards of superheated sand-glass tear through the flats.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} dives clear of the lightning craters and escapes ${loc}, but razor fulgurite glass shrapnel slashes ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} stays low between the ridges and sprints clear of ${loc} without a single glass burn or cut.`,
          secondaryEffect: 'glass_shrapnel',
        },
      ],
    },
    finalEvents: [
      {
        id: 'dome',
        title: 'Solar Mirror Convergence',
        bannerKey: 'desert_solar_flare',
        intro:
          'Blinding orbital mirrors converge inward across the desert basin, scorching everything beyond the shaded Sun-Bleached Cornucopia!',
        failText: 'is caught in the converging solar beam and incinerated',
        cause: 'incinerated by the solar mirror convergence',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'mutts',
        title: 'Burrowing Sandworm Mutts',
        bannerKey: 'desert_sandworms',
        intro:
          'Colossal armored Capitol sandworm mutts erupt through the churning dunes on every side, driving every surviving tribute atop the rocky plinth of the Sun-Bleached Cornucopia!',
        failText: 'is dragged beneath the dunes and devoured by burrowing sandworm mutts',
        cause: 'devoured by burrowing sandworm mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the thrashing burrowing sandworm mutts',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the edge of ${corn} into the churning sand, where a colossal burrowing sandworm mutt erupts and drags ${obj} beneath the dunes.`,
        edgeHazardCauseNoun: 'the burrowing sandworm mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the burrowing sandworm mutts',
      },
      {
        id: 'blizzard',
        title: 'Obsidian Glass Tempest',
        bannerKey: 'desert_glass_lightning',
        intro:
          'A screaming ring of dry lightning and razor-sharp volcanic glass tempest scours the outer wasteland, sparing only the calm eye around the Sun-Bleached Cornucopia!',
        failText: 'is shredded and buried by the obsidian glass tempest',
        cause: 'killed in the final obsidian glass tempest',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'flood',
        title: 'Collapsing Canyon Rim',
        bannerKey: 'desert_canyon_collapse',
        intro:
          'Seismic charges shatter the outer desert floor into a bottomless red-rock chasm, leaving only the elevated mesa of the Sun-Bleached Cornucopia standing!',
        failText: 'plummets into the collapsing canyon abyss',
        cause: 'fell into the collapsing canyon abyss',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the bottomless canyon abyss',
        edgeHazardSlipTail: (v, _obj, corn) =>
          `Wounded and off balance, ${v} loses footing on the crumbling edge of ${corn} and plunges down the sheer red-rock canyon abyss.`,
        edgeHazardCauseNoun: 'the collapsing canyon abyss',
        mercyKillEnabled: false,
      },
    ],
  },

  tundra: {
    id: 'tundra',
    name: 'Frozen Tundra',
    tagline: 'Frostpine woods, glacial flats, and subzero nights',
    description:
      'A subarctic wilderness of frost-crusted pines, icy crevasses, and brutal subzero nights where campfires and cold endurance decide who survives.',
    locationLabels: {
      cornucopia: 'Frost-Rimed Cornucopia',
      forest: 'Frostpine Woods',
      field: 'Glacial Tundra',
      lake: 'The Frozen Lake',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Frost-Rimed Cornucopia',
      forest: 'Frostpine Woods',
      field: 'the Glacial Tundra',
      lake: 'the Frozen Lake',
    },
    locationDescriptions: {
      cornucopia: 'Ice-sheathed clearing & supply core',
      forest: 'Snow-heavy evergreens & deep drifts',
      field: 'Wind-scoured ice sheets & crevasses',
      lake: 'Cracking frozen shore & icy meltwater',
    },
    locationIcons: {
      cornucopia: 'sparkles',
      forest: 'trees',
      field: 'snowflake',
      lake: 'ice',
    },
    locationBannerKeys: {
      cornucopia: 'theme_tundra',
      forest: 'tundra_taiga',
      field: 'tundra_glacier',
      lake: 'tundra_ice_crack',
    },
    terrain: {
      climbFeatureNoun: 'tall snow-laden pine',
      climbActionVerb: 'climbs high into a snow-laden pine',
      perchSpotPhrase: 'perched among the frosted pine boughs',
      perchInPhrase: 'in the frostpine',
      perchUpPhrase: 'up in the frostpine',
      perchBelowPhrase: 'beneath the snow-laden boughs',
      perchWatchTarget: 'the frosted boughs above',
      bluntImpactProp: 'a jagged ice ridge',
      scavengeStashSpot: 'beneath a packed snowdrift',
      scavengeWeaponSpot: 'half-buried in a frost-crusted snowbank',
      stealthBonus: 0.02,
      sponsorPriority: 'warmth',
      craftingNote: 'Insulated fur cloaks crafted from hunted pelts halve hypothermia risk',
    },
    accentHex: '#6CB8E6',
    dayOverlayTint: 'rgba(56, 126, 186, 0.16)',
    nightOverlayTint: 'rgba(14, 46, 88, 0.28)',
    randomEncounterMultiplier: 1.0,
    predatorEncounterWeightMultiplier: 1.15,
    weatherMultipliers: { rain: 0.7, heatwave: 0, freezing: 2.4, fog: 1.4 },
    scarcity: {
      foodHuntMultiplier: 0.82,
      waterSearchMultiplier: 0.85,
      lakeWaterSource: 'an ice-hole at the Frozen Lake',
      otherWaterSource: 'a glacial meltwater brook',
    },
    huntingGame: {
      large: { singular: 'caribou', plural: 'caribou', article: 'a', lbs: 60 },
      small: { singular: 'snowshoe hare', plural: 'snowshoe hares', article: 'a', lbs: 4 },
      bird: { singular: 'ptarmigan', plural: 'ptarmigans', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'caribou', plural: 'caribou', article: 'a', lbs: 60 },
        { singular: 'tundra reindeer', plural: 'tundra reindeer', article: 'a', lbs: 60 },
        { singular: 'arctic musk deer', plural: 'arctic musk deer', article: 'an', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'snowshoe hare', plural: 'snowshoe hares', article: 'a', lbs: 4 },
        { singular: 'arctic fox', plural: 'arctic foxes', article: 'an', lbs: 4 },
        { singular: 'tundra lemming pack', plural: 'tundra lemming packs', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'ptarmigan', plural: 'ptarmigans', article: 'a', lbs: 5 },
        { singular: 'snow goose', plural: 'snow geese', article: 'a', lbs: 5 },
        { singular: 'arctic grouse', plural: 'arctic grouse', article: 'an', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'snowy gyrfalcon',
        encounterIntro: 'a razor-taloned snowy gyrfalcon diving silently from a frostpine branch',
        deathCause: 'ripped open by a diving snowy gyrfalcon',
        ambushStyle: 'bleed',
      },
      boar: {
        name: 'frost-tusk boar',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a frost-tusk boar',
        meatLbs: 80,
        combatScore: 3,
      },
      bear: {
        name: 'polar bear',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a polar bear',
        meatLbs: 130,
        combatScore: 16,
        specialTrait: 'frost_bite',
      },
      snakes: [
        {
          name: 'snowy gyrfalcon',
          encounterIntro: 'a razor-taloned snowy gyrfalcon diving silently from a frostpine branch',
          deathCause: 'ripped open by a diving snowy gyrfalcon',
          ambushStyle: 'bleed',
        },
        {
          name: 'rabid arctic fox',
          encounterIntro: 'a snarling, rabid arctic fox lunging out of a snowdrift',
          deathCause: 'mauled to death by a rabid arctic fox',
          ambushStyle: 'disease',
        },
        {
          name: 'frost-burrowing wolverine',
          encounterIntro: 'a ferocious wolverine bursting straight out of a frozen snowbank',
          deathCause: 'savaged to death by an ambushing wolverine',
          ambushStyle: 'bleed',
        },
      ],
      boars: [
        {
          name: 'frost-tusk boar',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a frost-tusk boar',
          meatLbs: 85,
          combatScore: 3,
        },
        {
          name: 'lone arctic wolf',
          encounterVerb: 'mauls',
          deathCause: 'torn apart by a lone arctic wolf',
          meatLbs: 70,
          combatScore: 4,
        },
        {
          name: 'charging musk ox',
          encounterVerb: 'tramples',
          deathCause: 'trampled to death by a charging musk ox',
          meatLbs: 110,
          combatScore: 5,
        },
      ],
      bears: [
        {
          name: 'polar bear',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a polar bear',
          meatLbs: 135,
          combatScore: 16,
          specialTrait: 'frost_bite',
        },
        {
          name: 'charging bull moose',
          encounterVerb: 'tramples',
          deathCause: 'trampled to death by a charging bull moose',
          meatLbs: 140,
          combatScore: 14,
        },
        {
          name: 'giant snow leopard',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a giant snow leopard',
          meatLbs: 105,
          combatScore: 13,
          specialTrait: 'pounce',
        },
      ],
      bloodMoonApex: {
        name: 'dire wolf',
        plural: 'dire wolves',
        bloodCrazedLabel: 'blood-crazed dire wolf',
        leapIntro: 'a snarling dire wolf bounds out of the snowbound shadows',
        deathCause: 'torn apart by a dire wolf',
        fleeDeathCause: 'torn apart by a dire wolf while trying to flee',
        woundVerb: 'sinks its fangs into',
        meatLbs: 65,
        combatScore: 8,
      },
    },
    hazards: {
      quicksandName: 'thin glacial ice shelf',
      quicksandDeathCause: 'plunged beneath a shattering glacial ice shelf',
      trackerJackersName: 'shattering icicle ambush',
      jabberJaysName: 'subzero whiteout delirium',
      poisonBerriesName: 'winter aconite berries',
      poisonShortName: 'winter aconite',
      edibleForageName: 'edible tundra cloudberries',
      suspiciousForageName: 'frost-rimmed, suspicious berries',
      disabledHazards: ['tracker_jackers'],
      gamemakerLabels: {
        snake: 'Arctic Ambush Predator (Gyrfalcon / Rabid Fox / Wolverine)',
        quicksand: 'Thin Glacial Ice Collapse (Freezing Plunge)',
        trackerJackers: 'Shattering Icicle Ambush (Falling Ice Shards)',
        jabberJays: 'Subzero Whiteout Delirium (Frost Panic)',
        poisonBerries: 'Toxic Winter Aconite Patch (Wolfsbane Forage)',
      },
      memorialOfferings: {
        scatter: 'evergreen needles and powdery snow',
        cover: 'snow-dusted pine boughs and frost-covered stones',
        wreath: 'a woven ring of evergreen sprigs',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Glacial Avalanche',
          bannerKey: 'tundra_avalanche',
          effectKind: 'avalanche',
          verbDeath: 'buried alive in a thundering glacial avalanche',
          introText:
            'Gamemakers detonate the upper ridges above Frostpine Woods, sending a thunderous Glacial Avalanche roaring through the trees!',
          failDetail: (n) =>
            `${n} is overtaken by the wall of snow and splintered timber and buried beneath the avalanche.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} digs clear of the avalanche edge and escapes ${loc}, but suffers a crushing broken bone in ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} races laterally along the ridge and escapes ${loc} ahead of the avalanche unharmed.`,
          secondaryEffect: 'avalanche_crush',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Magnetic Aurora Blackout',
          bannerKey: 'tundra_aurora_blackout',
          effectKind: 'aurora',
          verbDeath: 'electrocuted and disoriented to death in a magnetic aurora blackout',
          introText:
            'Gamemakers overload the polar atmosphere above Frostpine Woods, unleashing a blinding Magnetic Aurora Blackout whose crackling geomagnetic ribbons arc violently through the evergreens!',
          failDetail: (n) =>
            `${n} is blinded by the strobing aurora plasma and struck down by a violent geomagnetic discharge among the pines.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} stumbles blind out of ${loc} with crackling geomagnetic burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} keeps eyes shielded and navigates by touch out of ${loc} completely unharmed.`,
          secondaryEffect: 'aurora_emp',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Subzero Cryo-Mist',
          bannerKey: 'tundra_cryo_mist',
          effectKind: 'blizzard',
          verbDeath: 'frozen solid in a subzero cryo-mist',
          introText:
            'Gamemakers flood the Frozen Lake with a flash-freezing Subzero Cryo-Mist that rimes skin and steel in seconds!',
          failDetail: (n) =>
            `${n} is swallowed by the flash-freezing mist and collapses frozen solid on the ice.`,
          injuryKind: 'hypothermia',
          escapeText: (n, loc) =>
            `${n} sprints clear of the advancing frost bank and escapes ${loc} unharmed.`,
          secondaryEffect: 'hypothermia_chill',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Shattering Ice Shelf',
          bannerKey: 'tundra_ice_crack',
          effectKind: 'tidal',
          verbDeath: 'plunged beneath the shattering ice shelf and drowned',
          introText:
            'Gamemakers fracture the Frozen Lake with under-ice charges, unleashing a Shattering Ice Shelf and freezing surge!',
          failDetail: (n) =>
            `${n} plunges through the buckling ice sheet into the black glacial water below.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} hauls onto a drifting ice floe, fights the freezing current, and scrambles off ${loc} alive.`,
          strFailText: (n) =>
            `${n} loses grip on the slick ice edge and is pulled beneath the freezing surge.`,
          strFailCause: 'pulled beneath the shattered ice shelf and drowned',
          escapeText: (n, loc) =>
            `${n} leaps across the cracking ice plates and reaches shore off ${loc} unharmed.`,
          secondaryEffect: 'ice_plunge',
        },
        {
          id: 'cryo_geyser',
          loc: 'lake',
          eventName: 'Cryo-Geyser Eruption',
          bannerKey: 'tundra_cryo_geyser',
          effectKind: 'cryo_geyser',
          verbDeath: 'scalded and flash-frozen by a pressurized cryo-geyser eruption',
          introText:
            'Gamemakers rupture pressurized geothermal vents beneath the Frozen Lake, blasting towering Cryo-Geyser Eruptions of boiling brine and flash-freezing ice shards across the shore!',
          failDetail: (n) =>
            `${n} is engulfed by a pressurized cryo-geyser blast and entombed in scalding sleet and jagged ice.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles off ${loc} with blistering thermal-brine scalds across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} dodges the erupting steam columns and sprints clear of ${loc} unharmed.`,
          secondaryEffect: 'cryo_scald',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Whiteout Polar Blizzard',
          bannerKey: 'tundra_blizzard',
          effectKind: 'blizzard',
          verbDeath: 'lost and frozen to death in a whiteout polar blizzard',
          introText:
            'Gamemakers blast a screaming Whiteout Polar Blizzard across the Glacial Tundra, snuffing campfires and erasing visibility!',
          failDetail: (n) =>
            `${n} is blinded by the razor snow squall and collapses frozen on the tundra.`,
          injuryKind: 'hypothermia',
          escapeText: (n, loc) =>
            `${n} pushes through the stinging wind and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'blizzard_douse',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Permafrost Crevasse Quake',
          bannerKey: 'tundra_crevasse',
          effectKind: 'crevasse',
          verbDeath: 'swallowed by a widening glacial crevasse',
          introText:
            'Gamemakers fracture the ice sheets across the Glacial Tundra, ripping open a labyrinth of bottomless crevasses!',
          failDetail: (n, p) =>
            `${n} loses footing on the tilting glacier slab and plunges to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Driving hands into the frozen ridge, ${n} hauls clear of the widening crevasse and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Sliding uncontrollably across the glassy ice, ${n} drops into the abyss to ${p} death.`,
          strFailCause: 'plunged into a glacial crevasse',
          escapeText: (n, loc) =>
            `${n} sprints along stable ice and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'crevasse_split',
        },
      ],
    },
    finalEvents: [
      {
        id: 'blizzard',
        title: 'Flash-Freeze Polar Vortex',
        bannerKey: 'tundra_blizzard',
        intro:
          'A catastrophic Flash-Freeze Polar Vortex locks the outer tundra in instant killing frost while geothermal vents warm only the Frost-Rimed Cornucopia!',
        failText: 'collapses in the polar vortex and freezes solid',
        cause: 'froze solid in the final polar vortex',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'flood',
        title: 'Shattering Iceberg Collapse',
        bannerKey: 'tundra_ice_crack',
        intro:
          'The outer glaciers shear apart and sink into black subzero water, leaving only the anchored ice-island of the Frost-Rimed Cornucopia afloat!',
        failText: 'plunges off the calving ice shelves into the freezing abyss',
        cause: 'plunged into the freezing abyss during the iceberg collapse',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the black subzero abyss',
        edgeHazardSlipTail: (v, _obj, corn) =>
          `Wounded and off balance, ${v} slides off the icy rim of ${corn} and plunges into the freezing black glacial water below.`,
        edgeHazardCauseNoun: 'the freezing glacial abyss',
        mercyKillEnabled: false,
      },
      {
        id: 'mutts',
        title: 'Frost-Stalker Pack Hunt',
        bannerKey: 'tundra_frost_stalkers',
        intro:
          'A relentless pack of pale, ice-armored Capitol frost-stalker mutts encircles the perimeter, herding every surviving tribute atop the Frost-Rimed Cornucopia!',
        failText: 'is hunted down and torn apart by the frost-stalker pack',
        cause: 'torn apart by Capitol frost-stalker mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snarling pack of frost-stalker mutts',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the rim of ${corn} and falls straight into the snarling pack of frost-stalker mutts waiting below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the frost-stalker mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the pack of frost-stalker mutts',
      },
      {
        id: 'dome',
        title: 'Subzero Cryo-Barrier Collapse',
        bannerKey: 'tundra_cryo_mist',
        intro:
          'A crystalline wall of liquid-nitrogen cryo-mist closes in across the frozen basin, herding every survivor onto the heated Frost-Rimed Cornucopia!',
        failText: 'is overtaken by the cryo-barrier and flash-frozen solid',
        cause: 'flash-frozen by the collapsing cryo-barrier',
        useStr: false,
        hasEdgeHazard: false,
      },
    ],
  },

  jungle: {
    id: 'jungle',
    name: 'Tropical Jungle',
    tagline: 'Emerald canopy, sunken marshes, and monsoon storms',
    description:
      'A steamy equatorial rainforest rich in game and rainfall, plagued by torrential monsoons, blinding canopy fog, and venomous predators.',
    locationLabels: {
      cornucopia: 'Overgrown Cornucopia',
      forest: 'The Emerald Canopy',
      field: 'The Sunken Marsh',
      lake: 'Lagoon Basin',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Overgrown Cornucopia',
      forest: 'the Emerald Canopy',
      field: 'the Sunken Marsh',
      lake: 'Lagoon Basin',
    },
    locationDescriptions: {
      cornucopia: 'Vine-draped clearing & weathered cache',
      forest: 'Towering banyan canopy & hidden predators',
      field: 'Misty wetlands, bogs & venomous reeds',
      lake: 'Deep tropical lagoon & monsoon banks',
    },
    locationIcons: {
      cornucopia: 'leaf',
      forest: 'canopy',
      field: 'marsh',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'theme_jungle',
      forest: 'jungle_canopy',
      field: 'jungle_marsh',
      lake: 'jungle_river',
    },
    terrain: {
      climbFeatureNoun: 'towering banyan tree',
      climbActionVerb: 'scrambles high into a towering banyan tree',
      perchSpotPhrase: 'perched high in the banyan canopy',
      perchInPhrase: 'in the banyan canopy',
      perchUpPhrase: 'up in the banyan canopy',
      perchBelowPhrase: 'beneath the tangled canopy',
      perchWatchTarget: 'the canopy branches above',
      bluntImpactProp: 'a thick ironwood trunk',
      scavengeStashSpot: 'beneath a moss-draped fallen log',
      scavengeWeaponSpot: 'beneath tangled jungle roots',
      stealthBonus: 0.1,
      sponsorPriority: 'antidote',
      craftingNote: 'Dart-frog venom can coat blades and arrowheads for poisonous strikes',
    },
    accentHex: '#3EB87A',
    dayOverlayTint: 'rgba(18, 102, 56, 0.16)',
    nightOverlayTint: 'rgba(8, 48, 30, 0.26)',
    randomEncounterMultiplier: 1.75,
    predatorEncounterWeightMultiplier: 2.25,
    weatherMultipliers: { rain: 1.95, heatwave: 1.4, freezing: 0, fog: 1.8 },
    scarcity: {
      foodHuntMultiplier: 1.2,
      waterSearchMultiplier: 1.25,
      lakeWaterSource: 'Lagoon Basin',
      otherWaterSource: 'a rainwater jungle creek',
    },
    huntingGame: {
      large: { singular: 'tapir', plural: 'tapirs', article: 'a', lbs: 60 },
      small: { singular: 'jungle agouti', plural: 'jungle agoutis', article: 'a', lbs: 4 },
      bird: { singular: 'tropical fowl', plural: 'tropical fowl', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'tapir', plural: 'tapirs', article: 'a', lbs: 60 },
        { singular: 'giant capybara', plural: 'giant capybaras', article: 'a', lbs: 60 },
        { singular: 'rainforest brocket deer', plural: 'rainforest brocket deer', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'jungle agouti', plural: 'jungle agoutis', article: 'a', lbs: 4 },
        { singular: 'green tree iguana', plural: 'green tree iguanas', article: 'a', lbs: 4 },
        { singular: 'coatimundi', plural: 'coatimundis', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'tropical fowl', plural: 'tropical fowl', article: 'a', lbs: 5 },
        { singular: 'scarlet macaw', plural: 'scarlet macaws', article: 'a', lbs: 5 },
        { singular: 'jungle curassow', plural: 'jungle curassows', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'emerald pit viper',
        encounterIntro: 'an emerald pit viper coiled in the low vines',
        deathCause: 'bitten by an emerald pit viper',
      },
      boar: {
        name: 'razor-tusk peccary',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a razor-tusk peccary',
        meatLbs: 80,
        combatScore: 3,
      },
      bear: {
        name: 'black jaguar',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a black jaguar',
        meatLbs: 115,
        combatScore: 14,
      },
      snakes: [
        {
          name: 'emerald pit viper',
          encounterIntro: 'an emerald pit viper coiled in the low vines',
          deathCause: 'bitten by an emerald pit viper',
        },
        {
          name: 'golden bushmaster viper',
          encounterIntro: 'a golden bushmaster viper lunging from a mossy hollow',
          deathCause: 'bitten by a golden bushmaster viper',
        },
        {
          name: 'venomous coral cobra',
          encounterIntro: 'a venomous coral cobra rearing up through the fern fronds',
          deathCause: 'bitten by a venomous coral cobra',
        },
        {
          name: 'jungle fer-de-lance',
          encounterIntro: 'a camouflaged fer-de-lance coiled along the muddy root path',
          deathCause: 'bitten by a jungle fer-de-lance',
        },
      ],
      boars: [
        {
          name: 'razor-tusk peccary',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a razor-tusk peccary',
          meatLbs: 80,
          combatScore: 3,
        },
        {
          name: 'snapping black caiman',
          encounterVerb: 'clamps down on',
          deathCause: 'dragged under and killed by a black caiman',
          meatLbs: 85,
          combatScore: 4,
        },
        {
          name: 'giant green anaconda',
          encounterVerb: 'crushes',
          deathCause: 'constricted to death by a giant green anaconda',
          meatLbs: 90,
          combatScore: 5,
          specialTrait: 'constrict',
        },
        {
          name: 'ferocious jungle ocelot',
          encounterVerb: 'slashes',
          deathCause: 'mauled to death by a ferocious jungle ocelot',
          meatLbs: 65,
          combatScore: 4,
          specialTrait: 'pounce',
        },
      ],
      bears: [
        {
          name: 'black jaguar',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a black jaguar',
          meatLbs: 115,
          combatScore: 14,
          specialTrait: 'pounce',
        },
        {
          name: 'massive saltwater crocodile',
          encounterVerb: 'clamps down on',
          deathCause: 'torn apart by a massive saltwater crocodile',
          meatLbs: 130,
          combatScore: 16,
        },
        {
          name: 'enraged silverback mutt-ape',
          encounterVerb: 'slams',
          deathCause: 'beaten to death by an enraged silverback mutt-ape',
          meatLbs: 125,
          combatScore: 15,
        },
        {
          name: 'giant harpy eagle-mutt',
          encounterVerb: 'rakes',
          deathCause: 'torn apart by a giant harpy eagle-mutt',
          meatLbs: 80,
          combatScore: 12,
          specialTrait: 'pounce',
        },
      ],
      bloodMoonApex: {
        name: 'shadow panther',
        plural: 'shadow panthers',
        bloodCrazedLabel: 'blood-crazed shadow panther',
        leapIntro: 'a snarling shadow panther drops from the dark canopy',
        deathCause: 'torn apart by a shadow panther',
        fleeDeathCause: 'torn apart by a shadow panther while trying to flee',
        woundVerb: 'rakes its crimson claws across',
        meatLbs: 65,
        combatScore: 8,
      },
    },
    hazards: {
      quicksandName: 'blood-leech mire',
      quicksandDeathCause: 'dragged beneath a blood-leech mire',
      trackerJackersName: 'tracker jackers',
      jabberJaysName: 'hallucinogenic canopy spore cloud',
      poisonBerriesName: 'belladonna berries',
      poisonShortName: 'belladonna',
      edibleForageName: 'ripe jungle fruit and wild figs',
      suspiciousForageName: 'brightly spotted, suspicious jungle fruit',
      gamemakerLabels: {
        snake: 'Jungle Venomous Ambush (Pit Viper / Cobra / Bushmaster)',
        quicksand: 'Blood-Leech Mire (Parasitic Bog)',
        trackerJackers: 'Tracker Jackers (Venomous Hive)',
        jabberJays: 'Hallucinogenic Spore Cloud (Toxic Canopy Mist)',
        poisonBerries: 'Poison-Dart Frog Hollow & Belladonna (Venomous Forage)',
      },
      memorialOfferings: {
        scatter: 'vibrant tropical orchids and petals',
        cover: 'broad palm fronds and hibiscus blossoms',
        wreath: 'a woven garland of tropical blossoms',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Carnivorous Vine Tangling',
          bannerKey: 'jungle_vines',
          effectKind: 'vines',
          verbDeath: 'strangled and lacerated by carnivorous jungle vines',
          introText:
            'Gamemakers electrify the canopy flora across the Emerald Canopy, sending razor-thorned Carnivorous Vines lashing down at every living tribute!',
          failDetail: (n) =>
            `${n} is ensnared by writhing thorn-vines and dragged up into the suffocating canopy.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} hacks free of the thrashing carnivorous vines and flees ${loc}, suffering deep thorny lacerations across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} weaves beneath the snapping tendrils and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'vine_snare',
        },
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Bioluminescent Spore Bloom',
          bannerKey: 'jungle_spores',
          effectKind: 'spores',
          verbDeath: 'poisoned and suffocated by a bioluminescent spore bloom',
          introText:
            'Gamemakers rupture glowing canopy pods across the Emerald Canopy, blanketing the rainforest in a hallucinogenic Bioluminescent Spore Bloom!',
          failDetail: (n) =>
            `${n} inhales the blistering emerald spores and collapses convulsing in the glowing haze.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} breaks clear of ${loc} with weeping spore blisters across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} holds their breath and sprints out of ${loc} completely unharmed.`,
          secondaryEffect: 'spore_poison',
        },
      ],
      lake: [
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Flash Monsoon Surge',
          bannerKey: 'jungle_monsoon',
          effectKind: 'tidal',
          verbDeath: 'swept under and drowned in a flash monsoon surge',
          introText:
            'Gamemakers open the upper rainforest spillways, sending a violent Flash Monsoon Surge roaring across Lagoon Basin!',
          failDetail: (n) =>
            `${n} is overwhelmed by the churning monsoon rapids and dragged under.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} grabs an overhanging banyan limb, resists the raging floodwaters, and scrambles out of ${loc} alive.`,
          strFailText: (n) =>
            `${n} is slammed by a floating log in the monsoon surge and pulled under to drown.`,
          strFailCause: 'pulled under and drowned in a flash monsoon surge',
          escapeText: (n, loc) =>
            `${n} outruns the rising floodwaters and reaches high ground beyond ${loc} unharmed.`,
          secondaryEffect: 'monsoon_wash',
        },
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Piranha Flood-Tide',
          bannerKey: 'jungle_piranha_flood',
          effectKind: 'piranha_flood',
          verbDeath: 'devoured by swarming piranhas in a flood-tide surge',
          introText:
            'Gamemakers breach the upper breeding pens above Lagoon Basin, sending a churning Piranha Flood-Tide teeming with razor-toothed fish surging over the banks!',
          failDetail: (n) =>
            `${n} is knocked off balance in the foaming shallows and stripped to the bone by frenzied piranhas.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles onto high roots out of ${loc}, bleeding from vicious piranha bites torn into ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults onto an overhanging banyan bough and swings clear of ${loc} untouched.`,
          secondaryEffect: 'piranha_frenzy',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Blood-Rain Fever Miasma',
          bannerKey: 'jungle_spores',
          effectKind: 'spores',
          verbDeath: 'choked to death by a virulent jungle fever miasma',
          introText:
            'Gamemakers release a stifling, hallucinogenic Blood-Rain Fever Miasma rolling across the Sunken Marsh!',
          failDetail: (n) =>
            `${n} is overwhelmed by the suffocating marsh miasma and never rises again.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) =>
            `${n} sprints across the stepping roots and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'fever_miasma',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Army Ant Swarm March',
          bannerKey: 'jungle_army_ants',
          effectKind: 'ant_swarm',
          verbDeath: 'overwhelmed and devoured by a marching army ant swarm',
          introText:
            'Gamemakers drive a seething, miles-wide black carpet of carnivorous insects across the Sunken Marsh in a relentless Army Ant Swarm March!',
          failDetail: (n) =>
            `${n} trips in the marsh mud and is instantly blanketed and devoured by millions of snapping army ants.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} tears free of the swarming column fleeing ${loc}, covered in searing mandible bites across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints along raised mossy logs and outruns the clicking swarm out of ${loc} unharmed.`,
          secondaryEffect: 'ant_swarm',
        },
      ],
    },
    finalEvents: [
      {
        id: 'dome',
        title: 'Canopy Wildfire Ring',
        bannerKey: 'jungle_wildfire',
        intro:
          'A roaring ring of incandescent jungle wildfire closes inward from every edge of the rainforest, driving every survivor onto the Overgrown Cornucopia!',
        failText: 'is engulfed by the converging canopy wildfire',
        cause: 'consumed by the final canopy wildfire ring',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'flood',
        title: 'Blood-Tide Jungle Deluge',
        bannerKey: 'jungle_piranha_flood',
        intro:
          'Swollen scarlet floodwaters swallow the rainforest floor, boiling with frenzied razor-toothed piranhas as tributes scramble atop the Overgrown Cornucopia!',
        failText: 'is dragged under and devoured by frenzied jungle piranhas',
        cause: 'devoured by piranhas in the final blood-tide jungle deluge',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the piranha-choked floodwaters',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the wet rim of ${corn} into the boiling scarlet floodwaters, where frenzied piranhas tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the piranha-choked floodwaters',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the frenzied piranha swarm',
      },
      {
        id: 'lizard_mutts',
        title: 'Strangler Vine Overgrowth',
        bannerKey: 'jungle_vines',
        intro:
          'Gamemakers accelerate bio-engineered razor Strangler Vines across the jungle perimeter, lashing upward around the base of the Overgrown Cornucopia!',
        failText: 'is ensnared and crushed by the closing strangler vines',
        cause: 'crushed by the final strangler vine overgrowth',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the writhing strangler vines',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the edge of ${corn} and plunges into the writhing mass of razor-thorned strangler vines below, which coil tightly and crush ${obj}.`,
        edgeHazardCauseNoun: 'the writhing strangler vines',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the writhing strangler vines',
      },
      {
        id: 'mutts',
        title: 'Apex Stalker Mutts',
        bannerKey: 'jungle_apex_panthers',
        intro:
          'A prowling pride of genetically enhanced venomous panther-mutts bursts from the emerald undergrowth, forcing every surviving tribute onto the Overgrown Cornucopia!',
        failText: 'is ambushed and torn apart by the apex stalker mutts',
        cause: 'torn apart by Capitol apex stalker mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the prowling apex stalker mutts',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} tumbles off ${corn} straight into the prowling apex stalker mutts waiting below, who pounce and tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the apex stalker mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the pack of apex stalker mutts',
      },
    ],
  },

  ruins: {
    id: 'ruins',
    name: 'Shattered Urban Ruins',
    tagline: 'Collapsed towers, rubble wastes, and ash-gray skies',
    description:
      'The decaying skeleton of a ruined metropolis—food is scarce among the concrete alleys, chemical fog drifts through the streets, and derelict structures threaten collapse.',
    locationLabels: {
      cornucopia: 'Capitol Plaza Cornucopia',
      forest: 'Collapsed District',
      field: 'The Rubble Wastes',
      lake: 'Flooded Reservoir',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Capitol Plaza Cornucopia',
      forest: 'the Collapsed District',
      field: 'the Rubble Wastes',
      lake: 'the Flooded Reservoir',
    },
    locationDescriptions: {
      cornucopia: 'Shattered marble plaza & supply center',
      forest: 'Hollowed high-rises & shadow alleys',
      field: 'Broken expressways & rebar wastes',
      lake: 'Sunken concrete basin & cistern water',
    },
    locationIcons: {
      cornucopia: 'landmark',
      forest: 'building',
      field: 'rubble',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'theme_ruins',
      forest: 'ruins_towers',
      field: 'ruins_collapse',
      lake: 'ruins_reservoir',
    },
    terrain: {
      climbFeatureNoun: 'rusted fire escape',
      climbActionVerb: 'clambers up a rusted skyscraper fire escape',
      perchSpotPhrase: 'perched high on the rusted fire escape',
      perchInPhrase: 'on the rusted fire escape',
      perchUpPhrase: 'up on the rusted fire escape',
      perchBelowPhrase: 'below the rusted fire escape',
      perchWatchTarget: 'the fire escape above',
      bluntImpactProp: 'a cracked concrete pillar',
      scavengeStashSpot: 'inside a cracked concrete alcove',
      scavengeWeaponSpot: 'amid shattered rebar and concrete rubble',
      stealthBonus: 0.06,
      sponsorPriority: 'armor_med',
      craftingNote: 'Salvaged rebar & kevlar scraps allow improvised armor upgrades',
    },
    accentHex: '#A79986',
    dayOverlayTint: 'rgba(38, 42, 50, 0.22)',
    nightOverlayTint: 'rgba(14, 18, 26, 0.30)',
    randomEncounterMultiplier: 1.15,
    predatorEncounterWeightMultiplier: 1.1,
    weatherMultipliers: { rain: 1.3, heatwave: 0.85, freezing: 1.2, fog: 1.6 },
    scarcity: {
      foodHuntMultiplier: 0.78,
      waterSearchMultiplier: 0.85,
      needsMode: 'scavenge',
      lakeWaterSource: 'the Flooded Reservoir',
      otherWaterSource: 'a cracked municipal water main',
    },
    huntingGame: {
      large: { singular: 'feral hog', plural: 'feral hogs', article: 'a', lbs: 60 },
      small: { singular: 'sewer rat pack', plural: 'sewer rat packs', article: 'a', lbs: 4 },
      bird: { singular: 'urban pigeon flock', plural: 'urban pigeon flocks', article: 'an', lbs: 5 },
      largeVariants: [
        { singular: 'feral hog', plural: 'feral hogs', article: 'a', lbs: 60 },
        { singular: 'stray urban goat', plural: 'stray urban goats', article: 'a', lbs: 60 },
        { singular: 'ruins wild boar', plural: 'ruins wild boars', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'sewer rat pack', plural: 'sewer rat packs', article: 'a', lbs: 4 },
        { singular: 'stray alley rabbit', plural: 'stray alley rabbits', article: 'a', lbs: 4 },
        { singular: 'feral street hare', plural: 'feral street hares', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'urban pigeon flock', plural: 'urban pigeon flocks', article: 'an', lbs: 5 },
        { singular: 'rooftop crow flock', plural: 'rooftop crow flocks', article: 'a', lbs: 5 },
        { singular: 'concrete gull flock', plural: 'concrete gull flocks', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'plague rat swarm',
        encounterIntro: 'a chittering plague rat swarm pouring out of a storm grate',
        deathCause: 'overrun and killed by a plague rat swarm',
        ambushStyle: 'disease',
      },
      boar: {
        name: 'feral junkyard hound',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a feral junkyard hound',
        meatLbs: 65,
        combatScore: 3,
      },
      bear: {
        name: 'armored sewer gator',
        encounterVerb: 'clamps down on',
        deathCause: 'dragged down and killed by an armored sewer gator',
        meatLbs: 120,
        combatScore: 15,
      },
      snakes: [
        {
          name: 'plague rat swarm',
          encounterIntro: 'a chittering plague rat swarm pouring out of a storm grate',
          deathCause: 'overrun and killed by a plague rat swarm',
          ambushStyle: 'disease',
        },
        {
          name: 'rabid alley hound',
          encounterIntro: 'a rabid alley hound lunging out of a collapsed stairwell',
          deathCause: 'mauled to death by a rabid alley hound',
          ambushStyle: 'bleed',
        },
        {
          name: 'toxic drain viper',
          encounterIntro: 'a mutant drain viper coiled inside a rusted cistern pipe',
          deathCause: 'bitten by a toxic drain viper',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'feral junkyard hound',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a feral junkyard hound',
          meatLbs: 65,
          combatScore: 3,
        },
        {
          name: 'rabid tunnel boar',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a rabid tunnel boar',
          meatLbs: 80,
          combatScore: 4,
        },
        {
          name: 'razor-clawed alley mutt',
          encounterVerb: 'slashes',
          deathCause: 'torn apart by a razor-clawed alley mutt',
          meatLbs: 60,
          combatScore: 4,
        },
      ],
      bears: [
        {
          name: 'armored sewer gator',
          encounterVerb: 'clamps down on',
          deathCause: 'dragged down and killed by an armored sewer gator',
          meatLbs: 120,
          combatScore: 15,
        },
        {
          name: 'feral mastiff alpha',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a feral mastiff alpha',
          meatLbs: 100,
          combatScore: 13,
        },
        {
          name: 'mutated ruins grizzly',
          encounterVerb: 'swipes',
          deathCause: 'mauled to death by a mutated ruins grizzly',
          meatLbs: 125,
          combatScore: 15,
        },
      ],
      bloodMoonApex: {
        name: 'dire wolf',
        plural: 'dire wolves',
        bloodCrazedLabel: 'blood-crazed dire wolf',
        leapIntro: 'a snarling dire wolf vaults out of the ruined shadows',
        deathCause: 'torn apart by a dire wolf',
        fleeDeathCause: 'torn apart by a dire wolf while trying to flee',
        woundVerb: 'sinks its fangs into',
        meatLbs: 65,
        combatScore: 8,
      },
    },
    hazards: {
      quicksandName: 'electrified floor collapse',
      quicksandDeathCause: 'plunged into an electrified basement collapse',
      trackerJackersName: 'automated Capitol sentry turret',
      jabberJaysName: 'corrupted Capitol siren broadcast',
      poisonBerriesName: 'chemical ration tabs',
      poisonShortName: 'chemical',
      edibleForageName: 'wild rooftop figs and courtyard vines',
      suspiciousForageName: 'corroded, chemical-stained ration tins',
      disabledHazards: ['poison_berries', 'jabber_jays'],
      gamemakerLabels: {
        snake: 'Urban Alley Ambush (Plague Rats / Rabid Hound / Drain Viper)',
        quicksand: 'Electrified Floor Collapse (Structural Hazard)',
        trackerJackers: 'Automated Sentry Turret (Capitol Defense)',
        jabberJays: 'Corrupted Siren Broadcast (Acoustic Alarm)',
        poisonBerries: 'Leaking Chemical Ration Crate (Tainted Salvage)',
      },
      memorialOfferings: {
        scatter: 'wild ivy and cracked marble shards',
        cover: 'tattered cloth and stacked masonry stones',
        wreath: 'a ring of wild ivy vines',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Gas Main Firestorm',
          bannerKey: 'ruins_demolition',
          effectKind: 'fire',
          verbDeath: 'consumed in a ruptured gas main firestorm',
          introText:
            'Gamemakers ignite underground pipelines across the Collapsed District, unleashing an explosive Gas Main Firestorm!',
          failDetail: (n) =>
            `${n} is trapped between burning facades and consumed by the gas firestorm.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives clear of ${loc} with severe flash burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints through a concrete underpass and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'ruins_salvage',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Skyscraper Structural Collapse',
          bannerKey: 'ruins_collapse',
          effectKind: 'collapse',
          verbDeath: 'crushed beneath a skyscraper structural collapse',
          introText:
            'Gamemakers detonate support columns across the Collapsed District, bringing towering concrete viaducts crashing down in a Structural Collapse!',
          failDetail: (n) =>
            `${n} cannot outrun the falling concrete slabs and is crushed beneath the rubble.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles free of the falling masonry in ${loc}, suffering a fractured bone in ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} weaves through falling debris and sprints clear of ${loc} completely unharmed.`,
          secondaryEffect: 'ruins_salvage',
        },
        {
          id: 'glass_downdraft',
          loc: 'forest',
          eventName: 'Shattered Glass Downdraft',
          bannerKey: 'ruins_glass_downdraft',
          effectKind: 'glass_storm',
          verbDeath: 'sliced apart in a howling shattered glass downdraft',
          introText:
            'Gamemakers fire acoustic pressure-blasts through the hollowed high-rises of the Collapsed District, funneling thousands of broken skyscraper panes into a lethal Shattered Glass Downdraft!',
          failDetail: (n) =>
            `${n} is caught in the open avenue as a roaring cyclone of razor skyscraper glass slices through the streets.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} dives into a stairwell fleeing ${loc}, suffering deep slicing glass lacerations across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} hugs the leeward concrete arcades and sprints clear of ${loc} without a scratch.`,
          secondaryEffect: 'glass_downdraft',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Toxic Chemical Smog',
          bannerKey: 'ruins_chlorine',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved in corrosive toxic chemical smog',
          introText:
            'Gamemakers rupture sealed drums beneath the Flooded Reservoir, releasing a blistering cloud of Toxic Chemical Smog that eats through armor and flesh!',
          failDetail: (n) =>
            `${n} is overtaken by the yellow-green chemical smog and collapses along the concrete banks.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} escapes ${loc} with searing chemical burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} climbs clear of the sunken basin and escapes ${loc} unharmed.`,
          secondaryEffect: 'smog_corrode',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Live Power Grid Arc-Storm',
          bannerKey: 'ruins_arc_storm',
          effectKind: 'arc_storm',
          verbDeath: 'electrocuted by a live power-grid arc-storm',
          introText:
            'Gamemakers energize severed high-voltage conduits submerged in the Flooded Reservoir, unleashing a crackling Live Power Grid Arc-Storm!',
          failDetail: (n) =>
            `${n} is struck by a blinding blue lightning arc leaping off the flooded concrete and electrocuted.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} is clipped by a stray high-voltage arc fleeing ${loc}, suffering severe electrical burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults onto dry rubber-lined debris and sprints clear of ${loc} unharmed.`,
          secondaryEffect: 'arc_shock',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Subway Tunnel Cave-In',
          bannerKey: 'ruins_collapse',
          effectKind: 'collapse',
          verbDeath: 'buried beneath a collapsing subway tunnel cave-in',
          introText:
            'Gamemakers collapse the hollow transit tunnels beneath the Rubble Wastes, dropping whole city blocks into a choking Subway Tunnel Cave-In!',
          failDetail: (n) =>
            `${n} falls with the buckling expressway and is buried beneath tons of rebar and dust.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles clear of the collapsing concrete in ${loc}, suffering a painful fracture in ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} leaps onto a solid bridge pier and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'cave_in',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Peacekeeper Drone Sweep',
          bannerKey: 'ruins_peacekeeper_drones',
          effectKind: 'drones',
          verbDeath: 'gunned down by a Capitol Peacekeeper drone sweep',
          introText:
            'Gamemakers deploy an armed squadron of Capitol Peacekeeper drones across the Rubble Wastes, sweeping crimson laser grids over every open intersection in a ruthless Peacekeeper Drone Sweep!',
          failDetail: (n) =>
            `${n} is pinned in a drone searchlight beam across the broken expressway and cut down by Capitol pulse-fire.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} sprints between concrete barricades to escape ${loc}, grazed by a searing Peacekeeper drone pulse across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} times the crimson searchlight sweeps and slips beneath an overpass out of ${loc} undetected.`,
          secondaryEffect: 'drone_sweep',
        },
      ],
    },
    finalEvents: [
      {
        id: 'blizzard',
        title: 'Demolition Countdown',
        bannerKey: 'ruins_demolition',
        intro:
          'Sequential demolition charges detonate inward ring by ring across the ruined skyline, collapsing every district outside the Capitol Plaza Cornucopia!',
        failText: 'is engulfed by the rolling demolition blast and buried in rubble',
        cause: 'killed in the final urban demolition countdown',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'dome',
        title: 'Blackout & Peacekeeper Hunter Drones',
        bannerKey: 'ruins_peacekeeper_drones',
        intro:
          'The ruined metropolis plunges into total blackout as a closing perimeter of Gamemaker-deployed Capitol Peacekeeper hunter drones sweeps lethal crimson laser grids inward toward the Capitol Plaza Cornucopia!',
        failText: 'is locked on in the blackout and eliminated by Capitol Peacekeeper hunter drones',
        cause: 'eliminated by Capitol Peacekeeper hunter drones in the final blackout',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'flood',
        title: 'Corrosive Chlorine Lockdown',
        bannerKey: 'ruins_chlorine',
        intro:
          'Pressurized chlorine tanks rupture around the outer avenues, flooding every lower street with lethal yellow-green gas below the elevated Capitol Plaza Cornucopia!',
        failText: 'is overtaken by the corrosive chlorine cloud and dissolved',
        cause: 'dissolved by the final chlorine lockdown',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the choking corrosive chlorine cloud',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} tumbles off the marble steps of ${corn} down into the blistering yellow-green chlorine cloud, which sears and suffocates ${obj}.`,
        edgeHazardCauseNoun: 'the corrosive chlorine cloud',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the choking chlorine gas',
      },
      {
        id: 'mutts',
        title: 'Steel-Jaw Hound Mutts',
        bannerKey: 'ruins_steel_hounds',
        intro:
          'Packs of cyber-plated Capitol steel-jaw hound mutts pour out of the subway tunnels on all sides, driving every surviving tribute atop the Capitol Plaza Cornucopia!',
        failText: 'is run down and torn apart by steel-jaw hound mutts',
        cause: 'torn apart by Capitol steel-jaw hound mutts',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snapping pack of steel-jaw hound mutts',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the steps of ${corn} and crashes straight into the snapping pack of steel-jaw hound mutts below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the steel-jaw hound mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the pack of steel-jaw hound mutts',
      },
    ],
  },
};

export const ARENA_THEMES: Record<ArenaThemeId, ArenaThemeDef> = {
  ...BASE_ARENA_THEMES,
  ...EXTRA_ARENA_THEMES,
  ...(MEGA_ARENA_THEMES as Record<string, ArenaThemeDef>),
} as Record<ArenaThemeId, ArenaThemeDef>;

export const ORIGINAL_FIVE_BIOME_IDS: ArenaThemeId[] = [
  'classic',
  'desert',
  'tundra',
  'jungle',
  'ruins',
];

export const ARENA_THEME_LIST: ArenaThemeDef[] = [
  ARENA_THEMES.classic,
  ARENA_THEMES.desert,
  ARENA_THEMES.tundra,
  ARENA_THEMES.jungle,
  ARENA_THEMES.ruins,
  ARENA_THEMES.volcano,
  ARENA_THEMES.archipelago,
  ARENA_THEMES.bayou,
  ARENA_THEMES.cavern,
  ARENA_THEMES.alpine,
  ARENA_THEMES.biodome,
  ARENA_THEMES.moor,
  ARENA_THEMES.savanna,
  ...ALL_MEGA_BIOMES.map((b) => b.themeDef),
];

export function getArenaTheme(themeId?: ArenaThemeId): ArenaThemeDef {
  if (themeId && ARENA_THEMES[themeId]) {
    return ARENA_THEMES[themeId];
  }
  return ARENA_THEMES.classic;
}

export function getThemeLocationLabel(
  themeId: ArenaThemeId | undefined,
  location: LocationId
): string {
  return getArenaTheme(themeId).locationLabels[location];
}

export function getThemeLocationNarrative(
  themeId: ArenaThemeId | undefined,
  location: LocationId
): string {
  return getArenaTheme(themeId).locationNarrativeLabels[location];
}

export function getFinalEventDef(
  themeId: ArenaThemeId | undefined,
  finalEventType: GamemakerForcedFinalEvent | null | undefined
): BiomeFinalEventDef | null {
  if (!finalEventType) return null;
  const theme = getArenaTheme(themeId);
  return (
    theme.finalEvents.find((fe) => fe.id === finalEventType) ??
    ARENA_THEMES.classic.finalEvents.find((fe) => fe.id === finalEventType) ??
    null
  );
}

export const BIOME_WEAPON_OVERRIDES: Record<
  ArenaThemeId,
  Partial<Record<string, string | string[]>>
> = {
  classic: {
    bow: ['arena_hunting_bow', 'bow'],
    spear: ['woodland_halberd', 'spear'],
    throwing_axes: ['tracker_hatchet', 'throwing_axes'],
  },
  desert: {
    mace: ['war_club', 'mace'],
    sickle: ['crescent_sickle', 'sickle'],
    shortsword: ['scimitar', 'shortsword'],
    longsword: ['sun_bronze_khopesh', 'khopesh'],
    rapier: ['jambiya', 'scorpion_whip'],
    bow: ['nomad_recurve_bow', 'bow'],
    daggers: ['canyon_throwing_knives', 'jambiya'],
    throwing_axes: ['canyon_throwing_knives', 'throwing_axes'],
    spear: ['scorpion_whip', 'spear'],
  },
  tundra: {
    mace: ['ice_pick', 'glacier_crampon_gauntlets'],
    battleaxe: ['frost_battleaxe', 'battleaxe'],
    trident: ['bone_harpoon', 'trident'],
    rapier: ['frost_stiletto', 'ivory_ulu_knife'],
    daggers: ['ivory_ulu_knife', 'frost_stiletto'],
    bow: ['inuit_bone_bow', 'bow'],
    crossbow: ['frost_sling', 'inuit_bone_bow'],
    shortsword: ['glacier_crampon_gauntlets', 'ivory_ulu_knife'],
    spear: ['bone_harpoon', 'spear'],
  },
  jungle: {
    mace: ['obsidian_club', 'jaguar_claw_knuckles'],
    shortsword: ['machete', 'jaguar_claw_knuckles'],
    longsword: ['heavy_machete', 'obsidian_club'],
    throwing_axes: ['chakram', 'canopy_bolas'],
    bow: ['poison_blowgun', 'bow'],
    crossbow: ['poison_blowgun', 'canopy_bolas'],
    spear: ['ironwood_spear', 'spear'],
    daggers: ['jaguar_claw_knuckles', 'daggers'],
    javelin: ['ironwood_spear', 'canopy_bolas'],
  },
  ruins: {
    mace: ['rebar_club', 'chain_wrench'],
    sickle: ['crowbar', 'chain_wrench'],
    shortsword: ['scrap_blade', 'sawtooth_machete'],
    longsword: ['sawtooth_machete', 'scrap_blade'],
    battleaxe: ['fire_axe', 'chain_wrench'],
    rapier: ['rebar_shiv', 'scrap_blade'],
    bow: ['flare_pistol_ruins', 'nail_gun'],
    crossbow: ['pipe_shotgun', 'nail_gun'],
    daggers: ['rebar_shiv', 'daggers'],
  },
  volcano: {
    longsword: ['obsidian_greatsword', 'obsidian_glaive'],
    battleaxe: ['obsidian_greatsword', 'battleaxe'],
    trident: ['magma_spear', 'obsidian_glaive'],
    spear: ['obsidian_glaive', 'basalt_maul'],
    mace: ['basalt_maul', 'war_club'],
    rapier: ['volcanic_kris', 'daggers'],
    daggers: ['volcanic_kris', 'sulfur_bomb_pouch'],
    javelin: ['cinder_bolas', 'sulfur_bomb_pouch'],
    bow: ['pyroclast_sling', 'bow'],
    throwing_axes: ['sulfur_bomb_pouch', 'cinder_bolas'],
  },
  archipelago: {
    trident: ['coral_trident', 'trident'],
    spear: ['shark_tooth_club', 'spear'],
    mace: ['shark_tooth_club', 'mace'],
    shortsword: ['barnacle_cutlass', 'machete'],
    javelin: ['weighted_net_spear', 'javelin'],
    crossbow: ['harpoon_speargun', 'crossbow'],
  },
  bayou: {
    longsword: ['gator_jaw_cleaver', 'heavy_machete'],
    battleaxe: ['gator_jaw_cleaver', 'battleaxe'],
    spear: ['alligator_spear', 'swamp_pitchfork'],
    trident: ['alligator_spear', 'frog_gig'],
    bow: ['bog_venom_blowpipe', 'cypress_crossbow'],
    crossbow: ['cypress_crossbow', 'bog_venom_blowpipe'],
    mace: ['bayou_hatchet', 'mace'],
    sickle: ['marsh_sickle', 'bayou_hatchet'],
    daggers: ['marsh_sickle', 'daggers'],
    javelin: ['frog_gig', 'alligator_spear'],
  },
  cavern: {
    longsword: ['quartz_halberd', 'longsword'],
    battleaxe: ['miner_dynamite_pick', 'quartz_halberd'],
    javelin: ['crystal_kunai', 'javelin'],
    daggers: ['crystal_kunai', 'daggers'],
    spear: ['miners_pickaxe', 'spore_lance'],
    trident: ['spore_lance', 'trident'],
    mace: ['echo_warhammer', 'stalactite_club'],
    bow: ['crystal_crossbow', 'bow'],
    crossbow: ['crystal_crossbow', 'crossbow'],
  },
  alpine: {
    spear: ['summit_halberd', 'glacial_climbing_axe'],
    mace: ['glacial_climbing_axe', 'ice_pick'],
    shortsword: ['alpenstock_pike', 'ice_piton_daggers'],
    rapier: ['frost_kukri', 'ice_piton_daggers'],
    daggers: ['ice_piton_daggers', 'frost_kukri'],
    battleaxe: ['avalanche_warhammer', 'frost_battleaxe'],
    longsword: ['summit_halberd', 'avalanche_warhammer'],
    bow: ['chamois_longbow', 'wind_recurve'],
    crossbow: ['wind_recurve', 'chamois_longbow'],
  },
  biodome: {
    shortsword: 'arc_baton',
    mace: 'arc_baton',
    sickle: 'titanium_dive_knife',
    rapier: 'titanium_dive_knife',
    daggers: 'titanium_dive_knife',
    spear: 'taser_trident',
    trident: 'taser_trident',
    javelin: 'pressurized_harpoon',
    bow: 'pressurized_harpoon',
    crossbow: 'pressurized_harpoon',
    throwing_axes: 'titanium_dive_knife',
    longsword: 'glass_claymore',
    battleaxe: 'glass_claymore',
  },
  moor: {
    longsword: 'grave_scythe',
    battleaxe: 'grave_scythe',
    trident: 'grave_scythe',
    spear: 'lantern_flail',
    mace: 'lantern_flail',
    club: 'lantern_flail',
    shortsword: 'barrow_dirk',
    daggers: 'barrow_dirk',
    rapier: 'silver_rapier',
    bow: 'thornwood_longbow',
    crossbow: 'thornwood_longbow',
  },
  savanna: {
    shortsword: ['assegai_spear', 'shortsword'],
    spear: ['assegai_spear', 'spear'],
    mace: ['knobkerrie', 'war_club'],
    longsword: ['acacia_warblade', 'scimitar'],
    battleaxe: ['acacia_warblade', 'battleaxe'],
    javelin: ['hunting_boomerang', 'javelin'],
    bow: ['sun_hunting_bow', 'bow'],
  },
  ...(MEGA_WEAPON_OVERRIDES as Record<string, Partial<Record<string, string | string[]>>>),
} as unknown as Record<ArenaThemeId, Partial<Record<string, string | string[]>>>;

export const BIOME_ARMOR_OVERRIDES: Record<ArenaThemeId, Partial<Record<string, string>>> = {
  classic: {},
  desert: {
    padded: 'sun_wraps',
    leather: 'sand_hide',
    chainmail: 'desert_lamellar',
    kevlar: 'mirage_composite_plate',
  },
  tundra: {
    padded: 'thermal_parka',
    leather: 'pelt_armor',
    chainmail: 'fur_brigandine',
    kevlar: 'glacier_kevlar_parka',
  },
  jungle: {
    padded: 'woven_bark',
    leather: 'caiman_hide',
    chainmail: 'chitin_scale',
    kevlar: 'jade_chitin_exoscale',
  },
  ruins: {
    padded: 'utility_jacket',
    leather: 'riot_pads',
    chainmail: 'tactical_rig',
    kevlar: 'ballistic_kevlar',
  },
  volcano: {
    padded: 'ash_cloak',
    leather: 'basalt_vest',
    chainmail: 'obsidian_plate',
    kevlar: 'magma_weave',
  },
  archipelago: {
    padded: 'driftwood_bracers',
    leather: 'sharkskin_vest',
    chainmail: 'coral_brigandine',
    kevlar: 'capitol_dive_weave',
  },
  bayou: {
    padded: 'oilskin_poncho',
    leather: 'gator_cuirass',
    chainmail: 'bog_iron_lamellar',
    kevlar: 'bayou_gator_plate',
  },
  cavern: {
    padded: 'miners_leather',
    leather: 'shale_vest',
    chainmail: 'quartz_mail',
    kevlar: 'diamond_quartz_plate',
  },
  alpine: {
    padded: 'wool_anorak',
    leather: 'ibex_coat',
    chainmail: 'crampon_mail',
    kevlar: 'alpine_glacier_exorig',
  },
  biodome: {
    padded: 'neoprene_suit',
    leather: 'dive_harness',
    chainmail: 'polycarbonate_plate',
    kevlar: 'deep_sea_exorig',
  },
  moor: {
    padded: 'mourning_coat',
    leather: 'barrow_jerkin',
    chainmail: 'grave_iron_hauberk',
    kevlar: 'moor_crypt_plate',
  },
  savanna: {
    padded: 'acacia_wrap',
    leather: 'wildebeest_vest',
    chainmail: 'bronze_sun_scale',
  },
  ...(MEGA_ARMOR_OVERRIDES as Record<string, Partial<Record<string, string>>>),
} as unknown as Record<ArenaThemeId, Partial<Record<string, string>>>;

const CORNUCOPIA_BASE_WEAPON_SLOTS = [
  'mace',
  'sickle',
  'throwing_axes',
  'spear',
  'longsword',
  'battleaxe',
  'daggers',
  'javelin',
  'rapier',
  'bow',
  'crossbow',
  'shortsword',
  'trident',
] as const;

let activeBiomeWeaponsOnlyFlag = false;

export function setActiveBiomeWeaponsOnly(active: boolean): void {
  activeBiomeWeaponsOnlyFlag = active;
}

export function resolveBiomeWeaponId(
  baseWeaponId: string,
  themeId?: ArenaThemeId,
  biomeWeaponsOnly?: boolean
): string {
  const biome = themeId ?? 'classic';
  if (biome === 'halo_ring') {
    return rollHaloWeaponId();
  }
  const overrides = BIOME_WEAPON_OVERRIDES[biome];
  const entry =
    overrides?.[baseWeaponId] ??
    (baseWeaponId === 'battleaxe' || baseWeaponId === 'throwing_axes'
      ? overrides?.['axe']
      : undefined);

  const onlyBiome = biomeWeaponsOnly ?? activeBiomeWeaponsOnlyFlag;
  if (entry) {
    if (Array.isArray(entry)) {
      return entry[Math.floor(Math.random() * entry.length)] ?? baseWeaponId;
    }
    return entry;
  }

  if (onlyBiome) {
    const sig = getBiomeWeaponPoolIds(biome).signature;
    if (sig.length > 0) {
      return sig[Math.floor(Math.random() * sig.length)];
    }
  }

  return baseWeaponId;
}

/** Returns all unique weapon IDs that can spawn in a given biome (signature + compatible shared weapons) */
export function getBiomeWeaponPoolIds(themeId?: ArenaThemeId): {
  signature: string[];
  shared: string[];
} {
  const biome = themeId ?? 'classic';
  const overrides = BIOME_WEAPON_OVERRIDES[biome] ?? {};
  const signatureSet = new Set<string>();
  const sharedSet = new Set<string>();
  const baseSet = new Set<string>(CORNUCOPIA_BASE_WEAPON_SLOTS);

  for (const slot of CORNUCOPIA_BASE_WEAPON_SLOTS) {
    const entry = overrides[slot];
    if (!entry) {
      sharedSet.add(slot);
    } else if (Array.isArray(entry)) {
      for (const wId of entry) {
        if (baseSet.has(wId)) sharedSet.add(wId);
        else signatureSet.add(wId);
      }
    } else {
      if (baseSet.has(entry)) sharedSet.add(entry);
      else signatureSet.add(entry);
    }
  }
  // Also gather any extra override keys (e.g. 'axe') so signature pools are complete
  for (const entry of Object.values(overrides)) {
    if (!entry) continue;
    if (Array.isArray(entry)) {
      for (const wId of entry) {
        if (!baseSet.has(wId)) signatureSet.add(wId);
      }
    } else if (!baseSet.has(entry)) {
      signatureSet.add(entry);
    }
  }
  return { signature: Array.from(signatureSet), shared: Array.from(sharedSet) };
}

export function resolveBiomeArmorId(
  baseArmorId: string,
  themeId?: ArenaThemeId
): string {
  const biome = themeId ?? 'classic';
  if (biome === 'halo_ring') {
    return rollHaloArmorId();
  }
  return BIOME_ARMOR_OVERRIDES[biome]?.[baseArmorId] ?? baseArmorId;
}

export function getBiomeArmorIdForTier(
  tier: number,
  themeId?: ArenaThemeId
): string {
  const base =
    tier >= 4
      ? 'kevlar'
      : tier === 3
      ? 'chainmail'
      : tier === 2
      ? 'leather'
      : tier === 1
      ? 'padded'
      : 'none';
  return resolveBiomeArmorId(base, themeId);
}

