import {
  ArenaThemeId,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  LocationId,
} from './types';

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
  | 'rubble';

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
    | 'spores';
  verbDeath: string;
  failDetail: (victimName: string, poss: string) => string;
  introText: string;
  injuryKind: 'str_check' | 'valley_fever' | 'hypothermia' | 'claw_gash' | 'burn' | 'blunt';
  injuryText?: (victimName: string, poss: string, part: string, locLabel: string) => string;
  escapeText: (victimName: string, locLabel: string) => string;
  strPassText?: (victimName: string, locLabel: string) => string;
  strFailText?: (victimName: string, poss: string) => string;
  strFailCause?: string;
}

export interface BiomeFinalEventDef {
  id: GamemakerForcedFinalEvent;
  title: string;
  bannerKey: string;
  intro: string;
  failText: string;
  cause: string;
  useStr: boolean;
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
  accentHex: string;
  dayOverlayTint: string;
  nightOverlayTint: string;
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
  };
  huntingGame: {
    large: { singular: string; plural: string; article: string; lbs: 60 };
    small: { singular: string; plural: string; article: string; lbs: 4 };
    bird: { singular: string; plural: string; article: string; lbs: 5 };
  };
  hostileWildlife: {
    snake: {
      name: string;
      encounterIntro: string;
      deathCause: string;
    };
    boar: {
      name: string;
      encounterVerb: string;
      deathCause: string;
      meatLbs: 80;
    };
    bear: {
      name: string;
      encounterVerb: string;
      deathCause: string;
      meatLbs: 120;
    };
  };
  hazards: {
    quicksandName: string;
    quicksandDeathCause: string;
    trackerJackersName: string;
    jabberJaysName: string;
    poisonBerriesName: string;
  };
  arenaEvents: Record<'forest' | 'lake' | 'field', BiomeAreaEventDef[]>;
  finalEvents: BiomeFinalEventDef[];
}

export const ARENA_THEMES: Record<ArenaThemeId, ArenaThemeDef> = {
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
    accentHex: '#D4A843',
    dayOverlayTint: 'rgba(0,0,0,0)',
    nightOverlayTint: 'rgba(0,0,0,0)',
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
      },
      bear: {
        name: 'massive bear',
        encounterVerb: 'swipes',
        deathCause: 'mauled to death by a bear',
        meatLbs: 120,
      },
    },
    hazards: {
      quicksandName: 'quicksand',
      quicksandDeathCause: 'swallowed by quicksand',
      trackerJackersName: 'tracker jackers',
      jabberJaysName: 'jabber jays',
      poisonBerriesName: 'nightlock berries',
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
    accentHex: '#E07A38',
    dayOverlayTint: 'rgba(180, 92, 24, 0.18)',
    nightOverlayTint: 'rgba(68, 28, 16, 0.24)',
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
    },
    hostileWildlife: {
      snake: {
        name: 'sidewinder viper',
        encounterIntro: 'a horned sidewinder viper buried in the warm sand',
        deathCause: 'bitten by a sidewinder viper',
      },
      boar: {
        name: 'desert javelina',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a desert javelina',
        meatLbs: 80,
      },
      bear: {
        name: 'canyon cougar',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a canyon cougar',
        meatLbs: 120,
      },
    },
    hazards: {
      quicksandName: 'desert sinkhole',
      quicksandDeathCause: 'swallowed by a desert sinkhole',
      trackerJackersName: 'desert hornet mutts',
      jabberJaysName: 'mirage echo-birds',
      poisonBerriesName: 'toxic cactus berries',
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Solar Flare Inferno',
          bannerKey: 'fire_storm',
          effectKind: 'fire',
          verbDeath: 'incinerated in a canyon solar flare',
          introText:
            'Gamemakers focus a blinding Solar Flare Inferno down the walls of Red Rock Canyon!',
          failDetail: (n) =>
            `${n} cannot escape the superheated sandstone gorge and is scorched alive.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles out of ${loc} with blistering solar burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} dives through a shaded cleft and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Scorpion Mutt Swarm',
          bannerKey: 'desert_scorpions',
          effectKind: 'swarm',
          verbDeath: 'stung to death by giant scorpion mutts',
          introText:
            'Gamemakers release a chittering Scorpion Mutt Swarm pouring from the crevices of Red Rock Canyon!',
          failDetail: (n) =>
            `${n} is overrun by armored scorpion mutts and stung fatally among the boulders.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} hacks through the scorpion mutts and flees ${loc}, suffering a jagged pincer gash across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults across the canyon boulders and outruns the scorpion mutts out of ${loc} unharmed.`,
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Toxic Alkali Mist',
          bannerKey: 'acidic_fog',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved by corrosive alkali mist',
          introText:
            'Gamemakers trigger volcanic vents beneath Mirage Oasis, sending a scorching Toxic Alkali Mist billowing over the shore!',
          failDetail: (n) =>
            `${n} is engulfed by the caustic alkali vapor and collapses along the oasis shore.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} flees ${loc} with raw alkali chemical burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} bolts upwind from the caustic vapor and escapes ${loc} unharmed.`,
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Boiling Geyser Flash Flood',
          bannerKey: 'desert_geyser',
          effectKind: 'tidal',
          verbDeath: 'swept away and scalded in a boiling geyser flood',
          introText:
            'Gamemakers rupture pressurized vents at Mirage Oasis, unleashing a Boiling Geyser Flash Flood across the basin!',
          failDetail: (n) =>
            `${n} is overtaken by the scalding surge from the oasis and swept under.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} catches a palm trunk against the scalding current, hauls clear of the flood, and escapes ${loc} unharmed.`,
          strFailText: (n) =>
            `${n} loses footing in the boiling flash flood and is dragged beneath the churning surge.`,
          strFailCause: 'drowned in a boiling oasis flash flood',
          escapeText: (n, loc) =>
            `${n} sprints up the dunes ahead of the scalding wave and escapes ${loc} unharmed.`,
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Blinding Sandstorm',
          bannerKey: 'desert_sandstorm',
          effectKind: 'dust',
          verbDeath: 'buried and suffocated in a blinding sandstorm',
          introText:
            'Gamemakers unleash a roaring Blinding Sandstorm across the Alkali Flats, turning the sky into a wall of terracotta grit!',
          failDetail: (n) =>
            `${n} loses all sense of direction in the howling sandstorm and suffocates beneath the drifting dunes.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) =>
            `${n} wraps cloth over their face and sprints clear of ${loc} completely unharmed.`,
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Fire Dust Devil',
          bannerKey: 'tornado',
          effectKind: 'tornado',
          verbDeath: 'hurled to death by a scorching fire dust devil',
          introText:
            'Gamemakers spin a blazing Fire Dust Devil howling across the Alkali Flats!',
          failDetail: (n, p) =>
            `${n} cannot outrun the roaring desert vortex and is lifted into the funnel to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Pinned at the edge of the desert vortex, ${n} anchors against a sandstone outcrop and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Torn off the salt crust by the vortex, ${n} is slammed across the flats to ${p} death.`,
          strFailCause: 'hurled to death by a fire dust devil',
          escapeText: (n, loc) =>
            `${n} outruns the spiraling dust devil and escapes ${loc} completely unharmed.`,
        },
      ],
    },
    finalEvents: [
      {
        id: 'mutts',
        title: 'Sand-Stalker Mutts',
        bannerKey: 'mutts',
        intro:
          'Armored sand-stalker mutts burst from the desert dunes, herding every surviving tribute toward the Sun-Bleached Cornucopia!',
        failText: 'is dragged beneath the sand and mauled by sand-stalker mutts',
        cause: 'mauled to death by sand-stalker mutts',
        useStr: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Desert Lizard Mutts',
        bannerKey: 'lizard_mutts',
        intro:
          'Venomous, sun-scaled lizard mutts pour out of the canyon walls, driving all survivors onto the Sun-Bleached Cornucopia!',
        failText: 'is torn apart by desert lizard mutts',
        cause: 'torn apart by desert lizard mutts',
        useStr: false,
      },
      {
        id: 'dome',
        title: 'Shrinking Solar Dome',
        bannerKey: 'dome',
        intro:
          'A searing gold forcefield collapses inward across the desert basin, forcing all remaining tributes onto the Sun-Bleached Cornucopia!',
        failText: 'is caught by the shrinking solar dome and incinerated',
        cause: 'incinerated by the shrinking solar dome',
        useStr: false,
      },
      {
        id: 'birds',
        title: 'Carnivorous Vulture Swarm',
        bannerKey: 'birds',
        intro:
          'A shrieking storm of iron-beaked vulture mutts darkens the desert sun, sparing only the Sun-Bleached Cornucopia!',
        failText: 'is torn apart by the carnivorous vulture swarm',
        cause: 'devoured by a carnivorous vulture swarm',
        useStr: false,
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
    accentHex: '#6CB8E6',
    dayOverlayTint: 'rgba(56, 126, 186, 0.16)',
    nightOverlayTint: 'rgba(14, 46, 88, 0.28)',
    weatherMultipliers: { rain: 0.7, heatwave: 0.15, freezing: 2.4, fog: 1.4 },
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
    },
    hostileWildlife: {
      snake: {
        name: 'frost viper',
        encounterIntro: 'a pale, cold-blooded frost viper coiled beneath an icy log',
        deathCause: 'bitten by a venomous frost viper',
      },
      boar: {
        name: 'frost-tusk boar',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a frost-tusk boar',
        meatLbs: 80,
      },
      bear: {
        name: 'polar bear',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a polar bear',
        meatLbs: 120,
      },
    },
    hazards: {
      quicksandName: 'hidden glacial crevasse',
      quicksandDeathCause: 'fell into a hidden glacial crevasse',
      trackerJackersName: 'frost-bite wasp mutts',
      jabberJaysName: 'howling snow-jays',
      poisonBerriesName: 'frostlock berries',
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
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Frost-Ape Mutt Attack',
          bannerKey: 'monkey_mutts',
          effectKind: 'mutts',
          verbDeath: 'torn apart by white-furred frost-ape mutts',
          introText:
            'Gamemakers unleash a savage pack of white-furred Frost-Ape Mutts crashing down from the snowy pines of Frostpine Woods!',
          failDetail: (n) =>
            `${n} slips in the deep drifts and is torn apart by the howling frost-ape mutts.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} fights off the frost-ape mutts and flees ${loc}, suffering a ragged claw wound across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} weaves through the frozen trunks and escapes ${loc} unharmed.`,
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
            'Gamemakers flood the Frozen Lake with a flash-freezing Subzero Cryo-Mist that frosts everything it touches!',
          failDetail: (n) =>
            `${n} is swallowed by the flash-freezing mist and collapses frozen solid on the ice.`,
          injuryKind: 'hypothermia',
          escapeText: (n, loc) =>
            `${n} sprints clear of the advancing frost bank and escapes ${loc} unharmed.`,
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Shattering Ice Shelf',
          bannerKey: 'tundra_ice_crack',
          effectKind: 'tidal',
          verbDeath: 'plunged beneath the shattering ice shelf and drowned',
          introText:
            'Gamemakers fracture the Frozen Lake with seismic charges, unleashing a Shattering Ice Shelf and freezing surge!',
          failDetail: (n) =>
            `${n} plunges through the buckling ice sheet into the black glacial water below.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} hauls onto a drifting floe, fights the freezing current, and scrambles off ${loc} unharmed.`,
          strFailText: (n) =>
            `${n} loses grip on the slick ice edge and is pulled beneath the freezing surge.`,
          strFailCause: 'pulled beneath the shattered ice shelf and drowned',
          escapeText: (n, loc) =>
            `${n} leaps across the cracking ice plates and reaches shore off ${loc} unharmed.`,
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Whiteout Gale',
          bannerKey: 'blizzard',
          effectKind: 'blizzard',
          verbDeath: 'lost and frozen to death in a blinding whiteout gale',
          introText:
            'Gamemakers blast a screaming Whiteout Gale across the Glacial Tundra, erasing visibility in seconds!',
          failDetail: (n) =>
            `${n} is blinded by the razor snow squall and collapses frozen on the tundra.`,
          injuryKind: 'hypothermia',
          escapeText: (n, loc) =>
            `${n} pushes through the stinging wind and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Ice-Shard Cyclone',
          bannerKey: 'tornado',
          effectKind: 'tornado',
          verbDeath: 'shredded and hurled to death by an ice-shard cyclone',
          introText:
            'Gamemakers spin up a razor-filled Ice-Shard Cyclone tearing across the Glacial Tundra!',
          failDetail: (n, p) =>
            `${n} is caught in the freezing vortex and hurled onto the jagged ice to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Bracing behind a glacial ridge, ${n} resists the cyclone's pull and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Lifted off the ice sheet by the vortex, ${n} cannot hold on and is dashed to ${p} death.`,
          strFailCause: 'hurled to death by an ice-shard cyclone',
          escapeText: (n, loc) =>
            `${n} outruns the howling ice cyclone and sprints out of ${loc} unharmed.`,
        },
      ],
    },
    finalEvents: [
      {
        id: 'blizzard',
        title: 'Cataclysmic Arctic Whiteout',
        bannerKey: 'blizzard',
        intro:
          'A catastrophic subzero whiteout locks the entire tundra in killing frost while heated vents warm only the Frost-Rimed Cornucopia!',
        failText: 'collapses in the whiteout and freezes to death',
        cause: 'froze to death in the final Arctic whiteout',
        useStr: true,
      },
      {
        id: 'mutts',
        title: 'Frost-Wolf Mutts',
        bannerKey: 'mutts',
        intro:
          'A pack of snow-white Frost-Wolf Mutts charges out of the pines, driving every remaining tribute onto the Frost-Rimed Cornucopia!',
        failText: 'is dragged down and mauled by frost-wolf mutts',
        cause: 'mauled to death by frost-wolf mutts',
        useStr: false,
      },
      {
        id: 'dome',
        title: 'Shrinking Barrier Dome',
        bannerKey: 'dome',
        intro:
          'The crystalline arena forcefield collapses inward across the frozen basin, herding all survivors onto the Frost-Rimed Cornucopia!',
        failText: 'is caught by the shrinking dome and disintegrated',
        cause: 'disintegrated by the shrinking arena dome',
        useStr: false,
      },
      {
        id: 'birds',
        title: 'Carnivorous Snow-Owl Swarm',
        bannerKey: 'birds',
        intro:
          'A silent, razor-taloned swarm of giant Snow-Owl Mutts descends from the clouds, avoiding only the Frost-Rimed Cornucopia!',
        failText: 'is torn apart by the carnivorous snow-owl swarm',
        cause: 'devoured by a carnivorous snow-owl swarm',
        useStr: false,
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
    accentHex: '#3EB87A',
    dayOverlayTint: 'rgba(18, 102, 56, 0.16)',
    nightOverlayTint: 'rgba(8, 48, 30, 0.26)',
    weatherMultipliers: { rain: 1.95, heatwave: 1.4, freezing: 0.1, fog: 1.8 },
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
      },
      bear: {
        name: 'black jaguar',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a black jaguar',
        meatLbs: 120,
      },
    },
    hazards: {
      quicksandName: 'sunken bog',
      quicksandDeathCause: 'dragged under by a sunken bog',
      trackerJackersName: 'tracker jackers',
      jabberJaysName: 'jungle jabber jays',
      poisonBerriesName: 'deadly belladonna berries',
    },
    arenaEvents: {
      forest: [
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Monkey Mutt Attack',
          bannerKey: 'monkey_mutts',
          effectKind: 'mutts',
          verbDeath: 'torn apart by monkey mutts in the canopy',
          introText:
            'Gamemakers unleash a screeching wave of orange-furred Monkey Mutts swinging down through the Emerald Canopy!',
          failDetail: (n) =>
            `${n} is surrounded in the undergrowth and torn apart by the snarling monkey mutts.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} slashes past the monkey mutts and escapes ${loc}, but suffers a deep bite and claw wound across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} bolts beneath the hanging roots and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Toxic Spore Cloud',
          bannerKey: 'jungle_spores',
          effectKind: 'spores',
          verbDeath: 'blistered and suffocated by a toxic spore cloud',
          introText:
            'Gamemakers burst giant canopy pods across the Emerald Canopy, blanketing the jungle floor in a burning Toxic Spore Cloud!',
          failDetail: (n) =>
            `${n} inhales the blistering jungle spores and collapses in the emerald haze.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} breaks clear of ${loc} with weeping toxic spore burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} holds their breath and sprints out of ${loc} completely unharmed.`,
        },
      ],
      lake: [
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Monsoon Flash Flood',
          bannerKey: 'jungle_monsoon',
          effectKind: 'tidal',
          verbDeath: 'swept under and drowned in a monsoon flash flood',
          introText:
            'Gamemakers open the upper spillways, sending a violent Monsoon Flash Flood surging across Lagoon Basin!',
          failDetail: (n) =>
            `${n} is overwhelmed by the churning monsoon rapids and dragged under.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} grabs an overhanging banyan limb, resists the raging floodwaters, and scrambles out of ${loc} unharmed.`,
          strFailText: (n) =>
            `${n} is slammed by a floating log in the monsoon surge and pulled under to drown.`,
          strFailCause: 'pulled under and drowned in a monsoon flash flood',
          escapeText: (n, loc) =>
            `${n} outruns the rising floodwaters and reaches high ground beyond ${loc} unharmed.`,
        },
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Acidic Swamp Fog',
          bannerKey: 'acidic_fog',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved by corrosive acidic swamp fog',
          introText:
            'Gamemakers pump a sizzling green Acidic Swamp Fog crawling out of Lagoon Basin!',
          failDetail: (n) =>
            `${n} is overtaken by the corrosive green fog and dissolved along the shoreline.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} escapes ${loc} with severe chemical blisters across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} outruns the creeping acid fog and sprints clear of ${loc} unharmed.`,
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Fever Miasma',
          bannerKey: 'jungle_spores',
          effectKind: 'spores',
          verbDeath: 'choked to death by a virulent jungle fever miasma',
          introText:
            'Gamemakers release a stifling golden Fever Miasma rolling across the Sunken Marsh!',
          failDetail: (n) =>
            `${n} is overwhelmed by the suffocating marsh miasma and never rises again.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) =>
            `${n} sprints across the stepping roots and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Tropical Cyclone',
          bannerKey: 'jungle_monsoon',
          effectKind: 'tornado',
          verbDeath: 'hurled to death by a tropical cyclone',
          introText:
            'Gamemakers unleash a howling Tropical Cyclone ripping uprooted palms across the Sunken Marsh!',
          failDetail: (n, p) =>
            `${n} cannot outrun the shrieking cyclone funnel and is hurled to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Clinging to tangled mangrove roots, ${n} resists the cyclone's fury and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Torn loose from the marsh banks by the wind, ${n} is flung through the air to ${p} death.`,
          strFailCause: 'hurled to death by a tropical cyclone',
          escapeText: (n, loc) =>
            `${n} races out of the cyclone's path and escapes ${loc} completely unharmed.`,
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Flooded Lagoon (Piranha Surge)',
        bannerKey: 'flood',
        intro:
          'Torrential monsoon floodwaters swallow the jungle lowlands, teeming with razor-toothed piranhas as tributes scramble atop the Overgrown Cornucopia!',
        failText: 'is dragged under and devoured by swarming piranhas',
        cause: 'devoured by piranhas in the flooded jungle',
        useStr: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Venomous Lizard Mutts',
        bannerKey: 'lizard_mutts',
        intro:
          'Packs of iridescent, venomous Lizard Mutts slither from the jungle canopy, driving every survivor onto the Overgrown Cornucopia!',
        failText: 'is torn apart by venomous lizard mutts',
        cause: 'torn apart by venomous lizard mutts',
        useStr: false,
      },
      {
        id: 'birds',
        title: 'Carnivorous Jungle Bird Swarm',
        bannerKey: 'birds',
        intro:
          'A deafening swarm of scarlet flesh-eating jungle birds descends on the treeline, sparing only the Overgrown Cornucopia!',
        failText: 'is torn apart by the carnivorous jungle birds',
        cause: 'devoured by carnivorous jungle birds',
        useStr: false,
      },
      {
        id: 'mutts',
        title: 'Apex Jaguar Mutts',
        bannerKey: 'mutts',
        intro:
          'Bio-engineered Apex Jaguar Mutts prowl out of the shadows, herding all surviving tributes onto the Overgrown Cornucopia!',
        failText: 'is mauled to death by apex jaguar mutts',
        cause: 'mauled to death by apex jaguar mutts',
        useStr: false,
      },
      {
        id: 'dome',
        title: 'Shrinking Barrier Dome',
        bannerKey: 'dome',
        intro:
          'The arena forcefield slices inward through the emerald canopy at lethal speed, driving every tribute onto the Overgrown Cornucopia!',
        failText: 'is caught by the shrinking dome and disintegrated',
        cause: 'disintegrated by the shrinking arena dome',
        useStr: false,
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
    accentHex: '#A79986',
    dayOverlayTint: 'rgba(38, 42, 50, 0.22)',
    nightOverlayTint: 'rgba(14, 18, 26, 0.30)',
    weatherMultipliers: { rain: 1.3, heatwave: 0.85, freezing: 1.2, fog: 1.6 },
    scarcity: {
      foodHuntMultiplier: 0.72,
      waterSearchMultiplier: 0.85,
      lakeWaterSource: 'the Flooded Reservoir',
      otherWaterSource: 'a cracked municipal water main',
    },
    huntingGame: {
      large: { singular: 'feral hog', plural: 'feral hogs', article: 'a', lbs: 60 },
      small: { singular: 'sewer rat pack', plural: 'sewer rat packs', article: 'a', lbs: 4 },
      bird: { singular: 'urban pigeon flock', plural: 'urban pigeon flocks', article: 'an', lbs: 5 },
    },
    hostileWildlife: {
      snake: {
        name: 'mutant gutter viper',
        encounterIntro: 'a mutant gutter viper coiled inside a rusted drainpipe',
        deathCause: 'bitten by a mutant gutter viper',
      },
      boar: {
        name: 'feral junkyard hound',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a feral junkyard hound',
        meatLbs: 80,
      },
      bear: {
        name: 'armored sewer gator',
        encounterVerb: 'clamps down on',
        deathCause: 'dragged down and killed by an armored sewer gator',
        meatLbs: 120,
      },
    },
    hazards: {
      quicksandName: 'collapsing floor sinkhole',
      quicksandDeathCause: 'plunged into a collapsing basement sinkhole',
      trackerJackersName: 'security micro-drones',
      jabberJaysName: 'static broadcast jays',
      poisonBerriesName: 'chemically tainted berries',
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Gas Main Firestorm',
          bannerKey: 'fire_storm',
          effectKind: 'fire',
          verbDeath: 'consumed in a ruptured gas main firestorm',
          introText:
            'Gamemakers ignite underground pipelines across the Collapsed District, unleashing a roaring Gas Main Firestorm!',
          failDetail: (n) =>
            `${n} is trapped between burning facades and consumed by the gas firestorm.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives clear of ${loc} with severe flash burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints through a concrete underpass and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Structural Collapse',
          bannerKey: 'ruins_collapse',
          effectKind: 'collapse',
          verbDeath: 'crushed beneath a massive structural collapse',
          introText:
            'Gamemakers trigger demolition charges across the Collapsed District, bringing towering concrete viaducts crashing down in a Structural Collapse!',
          failDetail: (n) =>
            `${n} cannot outrun the falling concrete slabs and is crushed beneath the rubble.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles free of the falling masonry in ${loc}, suffering a fractured bone in ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} weaves through falling debris and sprints clear of ${loc} completely unharmed.`,
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Toxic Chemical Smog',
          bannerKey: 'acidic_fog',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved in toxic industrial chemical smog',
          introText:
            'Gamemakers rupture sealed drums beneath the Flooded Reservoir, releasing a blistering cloud of Toxic Chemical Smog!',
          failDetail: (n) =>
            `${n} is overtaken by the yellow-green chemical smog and collapses along the concrete banks.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} escapes ${loc} with searing chemical burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} climbs clear of the sunken basin and escapes ${loc} unharmed.`,
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Dam Burst Surge',
          bannerKey: 'tidal_wave',
          effectKind: 'tidal',
          verbDeath: 'swept under and drowned by a dam burst surge',
          introText:
            'Gamemakers blow the retaining wall at the Flooded Reservoir, unleashing a thunderous Dam Burst Surge!',
          failDetail: (n) =>
            `${n} is swept off the concrete embankment by the roaring surge and drowned.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} grabs a steel girder against the torrent, resists the undertow, and climbs out of ${loc} unharmed.`,
          strFailText: (n) =>
            `${n} is slammed into submerged rubble by the dam burst and pulled under to drown.`,
          strFailCause: 'pulled under and drowned by a dam burst surge',
          escapeText: (n, loc) =>
            `${n} sprints up the concrete stairwell ahead of the wave and escapes ${loc} unharmed.`,
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Ash & Shrapnel Storm',
          bannerKey: 'ruins_collapse',
          effectKind: 'dust',
          verbDeath: 'suffocated in a choking ash and shrapnel storm',
          introText:
            'Gamemakers whip up a blinding Ash & Shrapnel Storm roaring across the Rubble Wastes!',
          failDetail: (n) =>
            `${n} is swallowed by the choking gray ash cloud and suffocates amid the wreckage.`,
          injuryKind: 'valley_fever',
          escapeText: (n, loc) =>
            `${n} ducks behind ruined concrete dividers and escapes ${loc} completely unharmed.`,
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Urban Wind Tunnel',
          bannerKey: 'tornado',
          effectKind: 'tornado',
          verbDeath: 'hurled into concrete ruins by a violent urban wind tunnel',
          introText:
            'Gamemakers unleash a monstrous Urban Wind Tunnel funneling swirling steel and debris across the Rubble Wastes!',
          failDetail: (n, p) =>
            `${n} cannot resist the shrieking vortex between the towers and is hurled to ${p} death.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `Gripping a bolted streetlight, ${n} withstands the howling wind tunnel and escapes ${loc} unharmed.`,
          strFailText: (n, p) =>
            `Torn off the cracked asphalt by the vortex, ${n} is slammed against a concrete pillar to ${p} death.`,
          strFailCause: 'hurled to death by an urban wind tunnel',
          escapeText: (n, loc) =>
            `${n} dives through a subway entrance and escapes ${loc} completely unharmed.`,
        },
      ],
    },
    finalEvents: [
      {
        id: 'mutts',
        title: 'Cyber-Hound Mutts',
        bannerKey: 'mutts',
        intro:
          'Packs of armored Cyber-Hound Mutts pour out of the subway tunnels, driving every surviving tribute onto the Capitol Plaza Cornucopia!',
        failText: 'is torn apart by cyber-hound mutts',
        cause: 'mauled to death by cyber-hound mutts',
        useStr: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Sewer Lizard Mutts',
        bannerKey: 'lizard_mutts',
        intro:
          'Pale, razor-clawed Sewer Lizard Mutts erupt from the storm drains, herding every survivor onto the Capitol Plaza Cornucopia!',
        failText: 'is torn apart by sewer lizard mutts',
        cause: 'torn apart by sewer lizard mutts',
        useStr: false,
      },
      {
        id: 'dome',
        title: 'EMP Shrinking Barrier Dome',
        bannerKey: 'dome',
        intro:
          'A crackling blue EMP forcefield collapses inward through the ruined skyscrapers, forcing all tributes onto the Capitol Plaza Cornucopia!',
        failText: 'is caught by the shrinking EMP dome and disintegrated',
        cause: 'disintegrated by the shrinking EMP dome',
        useStr: false,
      },
      {
        id: 'flood',
        title: 'Flooded Metropolis',
        bannerKey: 'flood',
        intro:
          'Dark reservoir floodwaters engulf the ruined streets, teeming with mutated carnivorous fish as survivors scramble onto the Capitol Plaza Cornucopia!',
        failText: 'is dragged under and devoured by mutated carnivorous fish',
        cause: 'devoured by mutated fish in the flooded metropolis',
        useStr: false,
      },
      {
        id: 'birds',
        title: 'Carnivorous Crow-Mutt Swarm',
        bannerKey: 'birds',
        intro:
          'A blackened cloud of razor-beaked Crow Mutts blankets the skyline, sparing only the Capitol Plaza Cornucopia!',
        failText: 'is torn apart by the carnivorous crow-mutt swarm',
        cause: 'devoured by a carnivorous crow-mutt swarm',
        useStr: false,
      },
      {
        id: 'blizzard',
        title: 'Sudden Urban Whiteout',
        bannerKey: 'blizzard',
        intro:
          'A brutal flash blizzard buries the ruined avenues in freezing sleet while thermal coils warm only the Capitol Plaza Cornucopia!',
        failText: 'collapses in the frozen streets and freezes to death',
        cause: 'froze to death in the final urban blizzard',
        useStr: true,
      },
    ],
  },
};

export const ARENA_THEME_LIST: ArenaThemeDef[] = [
  ARENA_THEMES.classic,
  ARENA_THEMES.desert,
  ARENA_THEMES.tundra,
  ARENA_THEMES.jungle,
  ARENA_THEMES.ruins,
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
