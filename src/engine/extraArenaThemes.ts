import type { ArenaThemeDef } from './arenaThemes';

export const EXTRA_ARENA_THEMES: Record<
  'volcano' | 'archipelago' | 'bayou' | 'cavern' | 'alpine' | 'biodome' | 'moor' | 'savanna',
  ArenaThemeDef
> = {
  volcano: {
    id: 'volcano',
    name: 'Volcanic Caldera',
    tagline: 'Obsidian spires, ash flats, and molten vents',
    description:
      'A blistering caldera ringed by jagged basalt ridges and boiling springs. Ashfall replaces rain, open ash flats penalize stealth, and sharp obsidian lets clever tributes hone lethal edges.',
    locationLabels: {
      cornucopia: 'Obsidian Spire',
      forest: 'Charred Basalt Forest',
      field: 'Ash & Lava Flats',
      lake: 'Boiling Thermal Springs',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Obsidian Spire',
      forest: 'the Charred Basalt Forest',
      field: 'the Ash & Lava Flats',
      lake: 'the Boiling Thermal Springs',
    },
    locationDescriptions: {
      cornucopia: 'Central volcanic pedestal & forged caches',
      forest: 'Petrified trees & smoking magma vents',
      field: 'Exposed ash plains & crusted lava tubes',
      lake: 'Scalding sulfur pools & mineral vents',
    },
    locationIcons: {
      cornucopia: 'cornucopia',
      forest: 'mountain',
      field: 'sun',
      lake: 'droplets',
    },
    locationBannerKeys: {
      cornucopia: 'theme_volcano',
      forest: 'volcano_basalt',
      field: 'volcano_ash_flats',
      lake: 'volcano_springs',
    },
    terrain: {
      climbFeatureNoun: 'jagged basalt pillar',
      climbActionVerb: 'scrambles up a jagged basalt pillar',
      perchSpotPhrase: 'perched atop the basalt ridge',
      perchInPhrase: 'on the basalt ledge',
      perchUpPhrase: 'up on the basalt ledge',
      perchBelowPhrase: 'below the volcanic crag',
      perchWatchTarget: 'the jagged basalt ledge above',
      bluntImpactProp: 'a column of black basalt',
      scavengeStashSpot: 'inside a cooled lava tube',
      scavengeWeaponSpot: 'among shattered obsidian shards',
      stealthBonus: -0.05,
      sponsorPriority: 'water',
      craftingNote: 'Obsidian Edge Honing (+1 melee combat score) & cinder-resistant wraps',
    },
    accentHex: '#F97316',
    dayOverlayTint: 'rgba(234, 88, 12, 0.08)',
    nightOverlayTint: 'rgba(124, 45, 18, 0.22)',
    randomEncounterMultiplier: 1.1,
    predatorEncounterWeightMultiplier: 1.15,
    weatherMultipliers: { rain: 0.9, heatwave: 2.4, freezing: 0.1, fog: 1.3 },
    scarcity: {
      foodHuntMultiplier: 0.85,
      waterSearchMultiplier: 0.72,
      lakeWaterSource: 'a cooled mineral runoff near the Boiling Thermal Springs',
      otherWaterSource: 'condensation trapped inside a shaded lava tube',
    },
    huntingGame: {
      large: { singular: 'ash-horned mountain goat', plural: 'ash-horned mountain goats', article: 'an', lbs: 60 },
      small: { singular: 'cinder iguana', plural: 'cinder iguanas', article: 'a', lbs: 4 },
      bird: { singular: 'soot-winged hawk', plural: 'soot-winged hawks', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'ash-horned mountain goat', plural: 'ash-horned mountain goats', article: 'an', lbs: 60 },
        { singular: 'basalt bighorn', plural: 'basalt bighorns', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'cinder iguana', plural: 'cinder iguanas', article: 'a', lbs: 4 },
        { singular: 'lava rock hyrax', plural: 'lava rock hyraxes', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'soot-winged hawk', plural: 'soot-winged hawks', article: 'a', lbs: 5 },
        { singular: 'caldera vulture', plural: 'caldera vultures', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'cinder viper',
        encounterIntro: 'a heat-seeking cinder viper coiled beside a warm basalt vent',
        deathCause: 'bitten by a venomous cinder viper',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'slag-plated boar',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a slag-plated boar',
        meatLbs: 75,
        combatScore: 4,
      },
      bear: {
        name: 'magma-armored hound mutt',
        encounterVerb: 'mauls',
        deathCause: 'torn apart by a magma-armored hound mutt',
        meatLbs: 90,
        combatScore: 6,
        specialTrait: 'pounce',
      },
      bloodMoonApex: {
        name: 'Ember-Fang Hellhound',
        plural: 'Ember-Fang Hellhounds',
        bloodCrazedLabel: 'molten-eyed Ember-Fang Hellhound',
        leapIntro: 'A massive Ember-Fang Hellhound with glowing slag plates erupts from the smoke',
        deathCause: 'mauled to death by an Ember-Fang Hellhound',
        fleeDeathCause: 'run down and scorched by an Ember-Fang Hellhound',
        woundVerb: 'sears and rakes',
        meatLbs: 65,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'cinder viper',
          encounterIntro: 'a heat-seeking cinder viper coiled beside a warm basalt vent',
          deathCause: 'bitten by a venomous cinder viper',
          ambushStyle: 'venom',
        },
        {
          name: 'obsidian centipede',
          encounterIntro: 'a foot-long obsidian centipede darting out from cracked slag',
          deathCause: 'killed by the searing venom of an obsidian centipede',
          ambushStyle: 'sting',
        },
      ],
      boars: [
        {
          name: 'slag-plated boar',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a slag-plated boar',
          meatLbs: 75,
          combatScore: 4,
        },
        {
          name: 'caldera fire-jackal',
          encounterVerb: 'savages',
          deathCause: 'torn apart by a caldera fire-jackal',
          meatLbs: 55,
          combatScore: 4,
          specialTrait: 'pounce',
        },
      ],
      bears: [
        {
          name: 'magma-armored hound mutt',
          encounterVerb: 'mauls',
          deathCause: 'torn apart by a magma-armored hound mutt',
          meatLbs: 90,
          combatScore: 6,
          specialTrait: 'pounce',
        },
        {
          name: 'ash-back monitor lizard',
          encounterVerb: 'rips into',
          deathCause: 'mauled by a giant ash-back monitor lizard',
          meatLbs: 85,
          combatScore: 5,
        },
      ],
    },
    hazards: {
      quicksandName: 'thin crusted magma sinkhole',
      quicksandDeathCause: 'fell through a crusted magma sinkhole',
      trackerJackersName: 'ember-wasp swarm',
      jabberJaysName: 'caldera echo-screech vents',
      poisonBerriesName: 'sulfur-blister pods',
      poisonShortName: 'sulfur-blister',
      edibleForageName: 'charred cactus bulbs',
      suspiciousForageName: 'glossy black sulfur-blister pods',
      disabledHazards: ['jabber_jays'],
      gamemakerLabels: {
        snake: 'Cinder Viper',
        quicksand: 'Magma Sinkhole',
        trackerJackers: 'Ember-Wasp Swarm',
        jabberJays: 'Caldera Screech Vent',
        poisonBerries: 'Sulfur-Blister Pods',
      },
      memorialOfferings: {
        scatter: 'smooth volcanic obsidian pebbles',
        cover: 'a cairn of black basalt stones',
        wreath: 'a ring of scorched mountain heather',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Pyroclastic Surge',
          bannerKey: 'volcano_pyroclastic',
          effectKind: 'fire',
          verbDeath: 'incinerated by a roaring pyroclastic surge',
          introText:
            'The caldera rim fractures and unleashes a superheated Pyroclastic Surge down through the Charred Basalt Forest, swallowing the petrified trunks in incandescent ash!',
          failDetail: (n) =>
            `${n} is overtaken by the rolling wall of incandescent ash and incinerated in seconds.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives behind a basalt overhang to escape ${loc}, suffering blistering pyroclastic burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints through a low lava tube and escapes ${loc} ahead of the ash cloud.`,
          secondaryEffect: 'dehydration',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Obsidian Shard Hailstorm',
          bannerKey: 'volcano_obsidian_hail',
          effectKind: 'glass_storm',
          verbDeath: 'sliced apart by falling volcanic glass in the Obsidian Shard Hailstorm',
          introText:
            'A pressurized caldera vent detonates overhead—thousands of razor-sharp volcanic glass splinters rain down through the Charred Basalt Forest in an Obsidian Shard Hailstorm!',
          failDetail: (n) =>
            `${n} is shredded by a blinding downpour of needle-sharp obsidian shards.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} shields their head behind a petrified trunk while fleeing ${loc}, deeply slashed across ${p} ${part} by falling obsidian.`,
          escapeText: (n, loc) =>
            `${n} darts from basalt arch to basalt arch and clears ${loc} without a scratch.`,
          secondaryEffect: 'glass_shrapnel',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Sulfur Gas Cloud',
          bannerKey: 'volcano_sulfur_gas',
          effectKind: 'acid_fog',
          verbDeath: 'asphyxiated by a choking volcanic sulfur gas cloud',
          introText:
            'Fissures beneath the Boiling Thermal Springs rupture, venting a dense yellow Sulfur Gas Cloud that blankets the shoreline in choking acidic fumes!',
          failDetail: (n, p) =>
            `${n} inhales a lungful of boiling sulfur gas as ${p} airway blisters shut.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} fights through the choking yellow haze out of ${loc}, suffering caustic sulfur burns along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} covers their face and scrambles upwind out of ${loc} unscathed.`,
          secondaryEffect: 'alkali_scald',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Superheated Steam Geyser Burst',
          bannerKey: 'volcano_steam_geyser',
          effectKind: 'cryo_geyser',
          verbDeath: 'scalded to death by a Superheated Steam Geyser Burst',
          introText:
            'Pressure spikes beneath the Boiling Thermal Springs—columns of scalding mineral water and volcanic steam explode skyward in a Superheated Steam Geyser Burst!',
          failDetail: (n) =>
            `${n} is caught directly over a rupturing vent and boiled alive in the blinding plume.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives clear of an exploding spring while escaping ${loc}, suffering severe steam scalds along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} leaps across dry mineral shelves and clears ${loc} untouched by the boiling jets.`,
          secondaryEffect: 'alkali_scald',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Lava Fissure Eruption',
          bannerKey: 'volcano_lava_fissure',
          effectKind: 'fire',
          verbDeath: 'swallowed by a splitting lava fissure across the Ash & Lava Flats',
          introText:
            'The crust of the Ash & Lava Flats splits open in a jagged Lava Fissure Eruption, spraying molten spatter and hurling glowing pumice bombs skyward!',
          failDetail: (n) =>
            `${n} loses footing as the ash plain cracks beneath them and plunges into the glowing magma rift.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} leaps across a widening magma crack out of ${loc}, struck by molten spatter that sears ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults over the cracking crust and clears ${loc} without a single burn.`,
          secondaryEffect: 'sand_bury',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Volcanic Ash-Lightning Storm',
          bannerKey: 'volcano_ash_lightning',
          effectKind: 'glass_lightning',
          verbDeath: 'struck down by dirty volcanic lightning on the Ash & Lava Flats',
          introText:
            'Static charges build inside a churning black ash column over the Ash & Lava Flats, unleashing rapid-fire violet bolts in a Volcanic Ash-Lightning Storm!',
          failDetail: (n) =>
            `${n} is struck squarely on the open ash plain by a blinding bolt of volcanic lightning.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} throws themselves flat in the ash fleeing ${loc}, scorched along ${p} ${part} by a nearby lightning strike.`,
          escapeText: (n, loc) =>
            `${n} drops into a low basalt gully and escapes ${loc} unscathed.`,
          secondaryEffect: 'arc_shock',
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Rising Magma Rings',
        bannerKey: 'volcano_final_magma_rings',
        intro:
          'Gamemakers trigger a catastrophic caldera eruption—concentric rivers of molten lava surge inward from every rim, leaving only the elevated Obsidian Spire above the glowing sea!',
        failText: 'is overtaken by the advancing magma wave and consumed by molten rock',
        cause: 'consumed by the rising magma rings of the final eruption',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the molten lava surging below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and staggering, ${v} slips off the jagged edge of ${corn} and plunges into the molten lava below, which consumes ${obj} in a flash of blinding fire.`,
        edgeHazardCauseNoun: 'the molten lava ring',
        mercyKillEnabled: false,
      },
      {
        id: 'mutts',
        title: 'Ember-Fang Hellhound Pack',
        bannerKey: 'volcano_final_hellhounds',
        intro:
          'Searing lava tunnels burst open around the arena as packs of molten-eyed Ember-Fang Hellhounds swarm inward, driving every survivor onto the Obsidian Spire!',
        failText: 'is cornered and torn apart by Ember-Fang Hellhounds',
        cause: 'mauled to death by Ember-Fang Hellhounds',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snarling Ember-Fang Hellhounds below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Off balance and bleeding, ${v} tumbles off ${corn} straight into the waiting Ember-Fang Hellhounds below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Ember-Fang Hellhounds',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Ember-Fang Hellhounds',
      },
      {
        id: 'blizzard',
        title: 'Closing Pyroclastic Ash Dome',
        bannerKey: 'volcano_final_ash_dome',
        intro:
          'A suffocating black dome of superheated volcanic ash and falling cinders contracts across the caldera, forcing every survivor onto the Obsidian Spire!',
        failText: 'is swallowed by the choking pyroclastic ash dome before reaching the Spire',
        cause: 'suffocated by the closing pyroclastic ash dome',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'birds',
        title: 'Cinder-Wing Fire Drake Siege',
        bannerKey: 'volcano_final_fire_drakes',
        intro:
          'Screaming flocks of molten-scaled Fire Drake mutts dive out of the volcanic smoke, scorching the outer ridges until only the Obsidian Spire remains unburned!',
        failText: 'is strafed with liquid fire and torn apart by Cinder-Wing Fire Drakes',
        cause: 'incinerated by Cinder-Wing Fire Drakes in the final siege',
        useStr: false,
        hasEdgeHazard: false,
      },
    ],
  },

  archipelago: {
    id: 'archipelago',
    name: 'Clockwork Archipelago',
    tagline: 'Tropical lagoon, mangrove wedges, and tidal sandbars',
    description:
      'A Quarter-Quell-inspired tropical island arena surrounded by saltwater. Raw lagoon water dehydrates unless tapped from trees or filtered, while periodic Clockwork Sector pulses disrupt unsuspecting wedges.',
    locationLabels: {
      cornucopia: 'Golden Reef Cornucopia',
      forest: 'Mangrove Jungle',
      field: 'Tidal Sandbars',
      lake: 'Saltwater Lagoon',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Golden Reef Cornucopia',
      forest: 'the Mangrove Jungle',
      field: 'the Tidal Sandbars',
      lake: 'the Saltwater Lagoon',
    },
    locationDescriptions: {
      cornucopia: 'Central reef spoke & dive gear cache',
      forest: 'Tangled mangroves & clockwork sectors',
      field: 'Shifting white sandbars & surf breaks',
      lake: 'Briny lagoon & prowling reef sharks',
    },
    locationIcons: {
      cornucopia: 'cornucopia',
      forest: 'canopy',
      field: 'waves',
      lake: 'droplets',
    },
    locationBannerKeys: {
      cornucopia: 'theme_archipelago',
      forest: 'archipelago_mangrove',
      field: 'archipelago_sandbars',
      lake: 'archipelago_lagoon',
    },
    terrain: {
      climbFeatureNoun: 'tall coconut palm',
      climbActionVerb: 'shimmies high up a tall coconut palm',
      perchSpotPhrase: 'perched among the palm fronds',
      perchInPhrase: 'in the coconut palm',
      perchUpPhrase: 'up in the palm canopy',
      perchBelowPhrase: 'beneath the swaying palms',
      perchWatchTarget: 'the palm crown above',
      bluntImpactProp: 'a jagged coral outcrop',
      scavengeStashSpot: 'tucked beneath gnarled mangrove roots',
      scavengeWeaponSpot: 'washed up inside a coral tide-pool',
      stealthBonus: 0.02,
      sponsorPriority: 'water',
      craftingNote: 'Tree-Tap Spiles extract pure freshwater from palms & mangroves',
    },
    accentHex: '#06B6D4',
    dayOverlayTint: 'rgba(6, 182, 212, 0.06)',
    nightOverlayTint: 'rgba(8, 51, 68, 0.20)',
    randomEncounterMultiplier: 1.25,
    predatorEncounterWeightMultiplier: 1.25,
    weatherMultipliers: { rain: 1.8, heatwave: 1.5, freezing: 0.05, fog: 1.1 },
    scarcity: {
      foodHuntMultiplier: 1.1,
      waterSearchMultiplier: 0.65,
      lakeWaterSource: 'the briny Saltwater Lagoon (requires filtering or desalination)',
      otherWaterSource: 'rainwater pooled inside broad palm leaves',
    },
    huntingGame: {
      large: { singular: 'reef sea turtle', plural: 'reef sea turtles', article: 'a', lbs: 60 },
      small: { singular: 'giant coconut crab', plural: 'giant coconut crabs', article: 'a', lbs: 4 },
      bird: { singular: 'tropical frigatebird', plural: 'tropical frigatebirds', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'reef sea turtle', plural: 'reef sea turtles', article: 'a', lbs: 60 },
        { singular: 'feral island hog', plural: 'feral island hogs', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'giant coconut crab', plural: 'giant coconut crabs', article: 'a', lbs: 4 },
        { singular: 'lagoon snapper', plural: 'lagoon snappers', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'tropical frigatebird', plural: 'tropical frigatebirds', article: 'a', lbs: 5 },
        { singular: 'island macaw', plural: 'island macaws', article: 'an', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'banded sea krait',
        encounterIntro: 'a banded sea krait slithering out of the shallows',
        deathCause: 'bitten by a deadly banded sea krait',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'razor-beak seabird flock',
        encounterVerb: 'slashes',
        deathCause: 'pecked and slashed to death by razor-beak seabirds',
        meatLbs: 45,
        combatScore: 4,
      },
      bear: {
        name: 'blacktip reef shark mutt',
        encounterVerb: 'savages',
        deathCause: 'dragged under and mauled by a blacktip reef shark mutt',
        meatLbs: 95,
        combatScore: 6,
        specialTrait: 'pounce',
      },
      bloodMoonApex: {
        name: 'Crimson Hammerhead Mutt',
        plural: 'Crimson Hammerhead Mutts',
        bloodCrazedLabel: 'frenzied Crimson Hammerhead Mutt',
        leapIntro: 'A massive amphibious Crimson Hammerhead Mutt surges straight onto the shore',
        deathCause: 'torn apart by a Crimson Hammerhead Mutt',
        fleeDeathCause: 'dragged into the surf by a Crimson Hammerhead Mutt',
        woundVerb: 'shreds',
        meatLbs: 70,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'banded sea krait',
          encounterIntro: 'a banded sea krait slithering out of the shallows',
          deathCause: 'bitten by a deadly banded sea krait',
          ambushStyle: 'venom',
        },
        {
          name: 'blue-ringed reef octopus',
          encounterIntro: 'a glowing blue-ringed octopus hiding in a tide-pool',
          deathCause: 'paralyzed by a blue-ringed reef octopus',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'razor-beak seabird flock',
          encounterVerb: 'slashes',
          deathCause: 'pecked and slashed to death by razor-beak seabirds',
          meatLbs: 45,
          combatScore: 4,
        },
        {
          name: 'clockwork baboon mutt',
          encounterVerb: 'mauls',
          deathCause: 'mauled by a clockwork baboon mutt',
          meatLbs: 65,
          combatScore: 4,
          specialTrait: 'pounce',
        },
      ],
      bears: [
        {
          name: 'blacktip reef shark mutt',
          encounterVerb: 'savages',
          deathCause: 'dragged under and mauled by a blacktip reef shark mutt',
          meatLbs: 95,
          combatScore: 6,
          specialTrait: 'pounce',
        },
        {
          name: 'giant saltwater crocodile',
          encounterVerb: 'crushes',
          deathCause: 'crushed in the jaws of a saltwater crocodile',
          meatLbs: 100,
          combatScore: 6,
          specialTrait: 'constrict',
        },
      ],
    },
    hazards: {
      quicksandName: 'sucking tidal undertow',
      quicksandDeathCause: 'dragged under by a sucking tidal undertow',
      trackerJackersName: 'venomous man-o-war jellyfish bloom',
      jabberJaysName: 'clockwork jabberjay wedge',
      poisonBerriesName: 'manchineel beach apples',
      poisonShortName: 'manchineel',
      edibleForageName: 'fresh island coconuts',
      suspiciousForageName: 'sweet-smelling green manchineel apples',
      gamemakerLabels: {
        snake: 'Banded Sea Krait',
        quicksand: 'Tidal Undertow',
        trackerJackers: 'Man-o-War Bloom',
        jabberJays: 'Clockwork Jabberjays',
        poisonBerries: 'Manchineel Apples',
      },
      memorialOfferings: {
        scatter: 'white coral shells and hibiscus petals',
        cover: 'woven palm fronds',
        wreath: 'a lei of sea-blossoms',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Clockwork Lightning Tree Strike',
          bannerKey: 'archipelago_lightning',
          effectKind: 'arc_storm',
          verbDeath: 'electrocuted by the Clockwork Lightning Tree Strike',
          introText:
            'Twelve chimes echo across the sky—the towering lightning tree in the Mangrove Jungle erupts in blinding arcs during a Clockwork Lightning Tree Strike!',
          failDetail: (n) =>
            `${n} is caught beneath the electrified canopy as a forked bolt arcs straight through them.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives clear of the exploding trunks in ${loc}, suffering blistering electrical burns along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} bolts out of ${loc} just as the twelfth lightning strike splits the sky behind them.`,
          secondaryEffect: 'arc_shock',
        },
        {
          id: 'acidic_fog',
          loc: 'forest',
          eventName: 'Blood Rain Squall',
          bannerKey: 'archipelago_blood_rain',
          effectKind: 'acid_fog',
          verbDeath: 'blinded and drowned during the suffocating Blood Rain Squall',
          introText:
            'A warm, blinding downpour of thick crimson liquid slams into the Mangrove Jungle—the clockwork wedge unleashes a disorienting Blood Rain Squall!',
          failDetail: (n) =>
            `${n} slips blindly down a slick ravine during the crimson downpour and snaps their neck on submerged roots.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} staggers half-blind out of ${loc}, slamming hard into mangrove roots and injuring ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} shields their eyes and crawls out of the crimson wedge of ${loc} unharmed.`,
          secondaryEffect: 'monsoon_wash',
        },
      ],
      lake: [
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Crushing Clockwork Tidal Wave',
          bannerKey: 'archipelago_tidal',
          effectKind: 'tidal',
          verbDeath: 'crushed against the reef by the Clockwork Tidal Wave',
          introText:
            'A deafening roar rises from the horizon—a towering wall of water crashes over the Saltwater Lagoon in a Crushing Clockwork Tidal Wave!',
          failDetail: (n) =>
            `${n} is hurled into razor-sharp coral by the crushing crest and dragged beneath the foam.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} latches onto a submerged reef pylon and rides out the surge, escaping ${loc} battered but intact.`,
          strFailText: (n) =>
            `${n} is ripped off their feet by the ferocious undertow and smashed against the reef.`,
          strFailCause: 'drowned and crushed in the Clockwork Tidal Wave',
          escapeText: (n, loc) =>
            `${n} dives cleanly under the breaking wave and swims out of ${loc} safely.`,
          secondaryEffect: 'piranha_frenzy',
        },
        {
          id: 'monkey_mutts',
          loc: 'lake',
          eventName: 'Reef Shark Feeding Frenzy',
          bannerKey: 'archipelago_shark_frenzy',
          effectKind: 'piranha_flood',
          verbDeath: 'torn apart in the shallows during the Reef Shark Feeding Frenzy',
          introText:
            'Submerged Gamemaker chum valves rupture across the Saltwater Lagoon—dozens of dorsal fins slice into the shallows in a Reef Shark Feeding Frenzy!',
          failDetail: (n) =>
            `${n} is dragged into chest-deep surf by thrashing reef shark mutts and torn apart.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles onto a jagged coral shelf fleeing ${loc}, bitten deeply along ${p} ${part} by a lunging shark mutt.`,
          escapeText: (n, loc) =>
            `${n} sprints up the wet sandbar and clears ${loc} before the fins close in.`,
          secondaryEffect: 'piranha_frenzy',
        },
      ],
      field: [
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Razor-Coral Waterspout',
          bannerKey: 'archipelago_waterspout',
          effectKind: 'tornado',
          verbDeath: 'shredded by a Razor-Coral Waterspout across the Tidal Sandbars',
          introText:
            'A screaming funnel of seawater and shattered reef spins across the Tidal Sandbars in a Razor-Coral Waterspout!',
          failDetail: (n) =>
            `${n} is hoisted into the spinning brine vortex and torn apart by whirling coral shards.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} flattens against a sand dune to escape ${loc}, sliced across ${p} ${part} by flying coral shrapnel.`,
          escapeText: (n, loc) =>
            `${n} dashes along the low-tide spit and clears ${loc} ahead of the spinning spout.`,
          secondaryEffect: 'glass_shrapnel',
        },
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Clockwork Acid-Mist Wedge',
          bannerKey: 'archipelago_acid_mist',
          effectKind: 'acid_fog',
          verbDeath: 'blistered and paralyzed inside the Clockwork Acid-Mist Wedge',
          introText:
            'The clockwork wedge chimes—a rolling emerald wall of blistering, nerve-searing acid fog sweeps rapidly across the Tidal Sandbars!',
          failDetail: (n) =>
            `${n} collapses twitching onto the sand as the caustic emerald mist blisters their skin and lungs.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} bolts across the invisible wedge boundary out of ${loc}, suffering searing acid-mist blisters across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} outruns the creeping emerald wall and crosses out of ${loc} unscathed.`,
          secondaryEffect: 'alkali_scald',
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Spinning Reef & Electrified Whirlpool',
        bannerKey: 'archipelago_final_whirlpool',
        intro:
          'The entire archipelago groans like a giant clock—outer sectors submerge beneath an electrified whirlpool while the Golden Reef Cornucopia locks as the final island above the churning brine!',
        failText: 'is dragged into the electrified whirlpool and pulled beneath the surf',
        cause: 'swallowed by the electrified clockwork whirlpool',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the electrified whirlpool churning below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Staggering on the wet reef, ${v} slips off ${corn} into the electrified whirlpool below, where crackling surf drags ${obj} under.`,
        edgeHazardCauseNoun: 'the electrified whirlpool',
        mercyKillEnabled: false,
      },
      {
        id: 'birds',
        title: 'Jabberjay & Razor-Gull Swarm',
        bannerKey: 'archipelago_final_gull_swarm',
        intro:
          'Thousands of shrieking razor-gulls and clockwork jabberjays spiral inward from the outer beach, driving every survivor toward the Golden Reef Cornucopia!',
        failText: 'is overwhelmed and shredded by the shrieking coastal mutt-bird swarm',
        cause: 'torn apart by the final razor-gull swarm',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'dome',
        title: 'Clockwork Lightning Ring',
        bannerKey: 'archipelago_final_lightning_ring',
        intro:
          'Every wedge of the Clockwork Archipelago triggers simultaneously, sending a contracting wall of crackling blue lightning inward toward the Golden Reef!',
        failText: 'is vaporized by the closing wall of Clockwork Sector lightning',
        cause: 'electrocuted by the closing Clockwork Lightning Ring',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Reef-Kraken Amphibian Siege',
        bannerKey: 'archipelago_final_kraken_mutts',
        intro:
          'Armored Reef-Kraken amphibian mutts surge out of the outer surf across every sandbar, driving every surviving tribute onto the Golden Reef Cornucopia!',
        failText: 'is dragged beneath the tide and crushed by Reef-Kraken mutts',
        cause: 'dragged under and crushed by Reef-Kraken mutts',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the writhing Reef-Kraken mutts below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Losing footing on wet coral, ${v} plunges off ${corn} straight into the writhing Reef-Kraken mutts below, who drag ${obj} beneath the waves.`,
        edgeHazardCauseNoun: 'the Reef-Kraken mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Reef-Kraken mutts',
      },
    ],
  },

  bayou: {
    id: 'bayou',
    name: 'Flooded Bayou',
    tagline: 'Misty cypress bogs, blackwater, and lurking gators',
    description:
      'A misty, waterlogged swamp draped in Spanish moss. High stealth (+10%) rewards ambushers, stagnant mud slows chases and increases infection risk, and clever tributes can brew healing Cypress Poultices.',
    locationLabels: {
      cornucopia: 'Sunken Gazebo',
      forest: 'Cypress Bog',
      field: 'Sinking Peat Marsh',
      lake: 'Blackwater Bayou',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Sunken Gazebo',
      forest: 'the Cypress Bog',
      field: 'the Sinking Peat Marsh',
      lake: 'the Blackwater Bayou',
    },
    locationDescriptions: {
      cornucopia: 'Half-submerged iron pavilion & crates',
      forest: 'Moss-draped cypress roots & dense fog',
      field: 'Treacherous peat bogs & leech pools',
      lake: 'Murky blackwater & alligator nests',
    },
    locationIcons: {
      cornucopia: 'cornucopia',
      forest: 'trees',
      field: 'marsh',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'theme_bayou',
      forest: 'bayou_cypress',
      field: 'bayou_marsh',
      lake: 'bayou_blackwater',
    },
    terrain: {
      climbFeatureNoun: 'moss-draped bald cypress',
      climbActionVerb: 'scrambles up a moss-draped bald cypress',
      perchSpotPhrase: 'hidden among the dripping cypress boughs',
      perchInPhrase: 'in the cypress tree',
      perchUpPhrase: 'up in the moss-draped cypress',
      perchBelowPhrase: 'wading beneath the cypress knees',
      perchWatchTarget: 'the moss-curtained branches above',
      bluntImpactProp: 'a gnarled cypress knee',
      scavengeStashSpot: 'inside a hollow cypress trunk',
      scavengeWeaponSpot: 'half-buried in the black bog mud',
      stealthBonus: 0.1,
      sponsorPriority: 'antidote',
      craftingNote: 'Cypress Poultices cure bog infections & speed wound healing',
    },
    accentHex: '#10B981',
    dayOverlayTint: 'rgba(6, 78, 59, 0.14)',
    nightOverlayTint: 'rgba(2, 44, 34, 0.28)',
    randomEncounterMultiplier: 1.35,
    predatorEncounterWeightMultiplier: 1.5,
    weatherMultipliers: { rain: 1.9, heatwave: 1.1, freezing: 0.2, fog: 2.6 },
    scarcity: {
      foodHuntMultiplier: 1.05,
      waterSearchMultiplier: 1.3,
      lakeWaterSource: 'the murky Blackwater Bayou',
      otherWaterSource: 'a sluggish cypress creek',
    },
    huntingGame: {
      large: { singular: 'swamp deer', plural: 'swamp deer', article: 'a', lbs: 60 },
      small: { singular: 'bayou nutria', plural: 'bayou nutria', article: 'a', lbs: 4 },
      bird: { singular: 'marsh heron', plural: 'marsh herons', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'swamp deer', plural: 'swamp deer', article: 'a', lbs: 60 },
        { singular: 'feral bayou hog', plural: 'feral bayou hogs', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'bayou nutria', plural: 'bayou nutria', article: 'a', lbs: 4 },
        { singular: 'snapping turtle', plural: 'snapping turtles', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'marsh heron', plural: 'marsh herons', article: 'a', lbs: 5 },
        { singular: 'wood duck', plural: 'wood ducks', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'cottonmouth water moccasin',
        encounterIntro: 'a cottonmouth water moccasin lunging from the floating reeds',
        deathCause: 'bitten by a venomous cottonmouth moccasin',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'razorback bog hog',
        encounterVerb: 'gores',
        deathCause: 'gored to death by a razorback bog hog',
        meatLbs: 80,
        combatScore: 4,
      },
      bear: {
        name: 'armored bayou gator mutt',
        encounterVerb: 'death-rolls',
        deathCause: 'dragged under and torn apart by a bayou gator mutt',
        meatLbs: 95,
        combatScore: 6,
        specialTrait: 'constrict',
      },
      bloodMoonApex: {
        name: 'Dread-Jaw Leviathan Gator',
        plural: 'Dread-Jaw Leviathan Gators',
        bloodCrazedLabel: 'scarred Dread-Jaw Leviathan Gator',
        leapIntro: 'A colossal Dread-Jaw Leviathan Gator bursts out of the black water with a thunderous snap',
        deathCause: 'devoured by a Dread-Jaw Leviathan Gator',
        fleeDeathCause: 'dragged beneath the bog by a Dread-Jaw Leviathan Gator',
        woundVerb: 'clamps down on',
        meatLbs: 80,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'cottonmouth water moccasin',
          encounterIntro: 'a cottonmouth water moccasin lunging from the floating reeds',
          deathCause: 'bitten by a venomous cottonmouth moccasin',
          ambushStyle: 'venom',
        },
        {
          name: 'bog copperhead',
          encounterIntro: 'a bog copperhead coiled on a rotting cypress root',
          deathCause: 'bitten by a venomous bog copperhead',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'razorback bog hog',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a razorback bog hog',
          meatLbs: 80,
          combatScore: 4,
        },
        {
          name: 'swamp panther',
          encounterVerb: 'mauls',
          deathCause: 'mauled by a stalking swamp panther',
          meatLbs: 65,
          combatScore: 5,
          specialTrait: 'pounce',
        },
      ],
      bears: [
        {
          name: 'armored bayou gator mutt',
          encounterVerb: 'death-rolls',
          deathCause: 'dragged under and torn apart by a bayou gator mutt',
          meatLbs: 95,
          combatScore: 6,
          specialTrait: 'constrict',
        },
        {
          name: 'giant snapping-turtle mutt',
          encounterVerb: 'shears into',
          deathCause: 'mauled by a giant snapping-turtle mutt',
          meatLbs: 85,
          combatScore: 5,
        },
      ],
    },
    hazards: {
      quicksandName: 'bottomless peat sinkhole',
      quicksandDeathCause: 'swallowed by a bottomless peat sinkhole',
      trackerJackersName: 'venomous bog-hornet nest',
      jabberJaysName: 'echoing swamp-wraith lures',
      poisonBerriesName: 'deadly water hemlock',
      poisonShortName: 'water hemlock',
      edibleForageName: 'wild cattail shoots',
      suspiciousForageName: 'clustered white water hemlock stems',
      gamemakerLabels: {
        snake: 'Water Moccasin',
        quicksand: 'Peat Sinkhole',
        trackerJackers: 'Bog-Hornet Nest',
        jabberJays: 'Swamp-Wraith Lures',
        poisonBerries: 'Water Hemlock',
      },
      memorialOfferings: {
        scatter: 'white swamp lilies',
        cover: 'drapes of silver Spanish moss',
        wreath: 'a braided wreath of cypress sprigs',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'acidic_fog',
          loc: 'forest',
          eventName: 'Toxic Bog Gas Eruption',
          bannerKey: 'bayou_bog_gas',
          effectKind: 'acid_fog',
          verbDeath: 'suffocated by a Toxic Bog Gas Eruption',
          introText:
            'Pockets of pressurized methane and rot burst across the Cypress Bog, shrouding the trees in a blistering Toxic Bog Gas Eruption!',
          failDetail: (n) =>
            `${n} collapses choking into the stagnant bog water as the toxic marsh gas overwhelms them.`,
          injuryKind: 'poison',
          injuryText: (n, p, part, loc) =>
            `${n} stumbles coughing out of ${loc}, sickened by toxic marsh fumes burning ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} climbs onto high root-mounds and clears ${loc} before the gas cloud settles.`,
          secondaryEffect: 'fever_miasma',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Strangler-Moss Canopy Collapse',
          bannerKey: 'bayou_moss_collapse',
          effectKind: 'vines',
          verbDeath: 'tangled and dragged under by the Strangler-Moss Canopy Collapse',
          introText:
            'Waterlogged cypress boughs and barbed strangler moss snap loose across the Cypress Bog, crashing down in a suffocating Strangler-Moss Canopy Collapse!',
          failDetail: (n) =>
            `${n} is pinned beneath a falling cypress limb and throttled by barbed swamp vines.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} hacks free of falling vines fleeing ${loc}, deeply torn along ${p} ${part} by thorny bog tendrils.`,
          escapeText: (n, loc) =>
            `${n} weaves between plunging boughs and escapes ${loc} completely unscathed.`,
          secondaryEffect: 'vine_snare',
        },
      ],
      lake: [
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Flesh-Eating Leech Flood',
          bannerKey: 'bayou_leech_flood',
          effectKind: 'piranha_flood',
          verbDeath: 'bled dry during the Flesh-Eating Leech Flood',
          introText:
            'The Blackwater Bayou swells over its banks, unleashing thousands of writhing Gamemaker blood-leeches in a horrifying Flesh-Eating Leech Flood!',
          failDetail: (n) =>
            `${n} is pulled under the black floodwater, swarmed by mutt-leeches until they bleed out.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} tears dozens of biting mutt-leeches off ${p} ${part} while splashing clear of ${loc}.`,
          escapeText: (n, loc) =>
            `${n} vaults across floating logs and escapes ${loc} completely untouched.`,
          secondaryEffect: 'piranha_frenzy',
        },
        {
          id: 'fire_storm',
          loc: 'lake',
          eventName: 'Alligator Nesting Frenzy',
          bannerKey: 'bayou_gator_frenzy',
          effectKind: 'mutts',
          verbDeath: 'death-rolled beneath the Blackwater Bayou during the Alligator Nesting Frenzy',
          introText:
            'Submerged sonar lures pulse beneath the Blackwater Bayou—armored alligator mutts surge onto every muddy bank in a savage Alligator Nesting Frenzy!',
          failDetail: (n) =>
            `${n} is clamped by armored jaws at the water's edge and dragged into the murky depths.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} wrenches free of snapping jaws escaping ${loc}, suffering jagged bite wounds along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} scrambles up a mossy cypress root and clears ${loc} ahead of the snapping jaws.`,
          secondaryEffect: 'piranha_frenzy',
        },
      ],
      field: [
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Liquefying Peat Quicksand Surge',
          bannerKey: 'bayou_peat_surge',
          effectKind: 'sinkhole',
          verbDeath: 'pulled beneath the liquefying peat marsh',
          introText:
            'Subterranean vibrators turn the Sinking Peat Marsh into churning muck in a Liquefying Peat Quicksand Surge!',
          failDetail: (n) =>
            `${n} sinks chest-deep into the churning peat and is sucked under before they can grab a root.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} hauls themselves free using a cypress root and crawls out of ${loc} coated in mud.`,
          strFailText: (n) =>
            `${n} cannot break the suction of the peat marsh and disappears beneath the surface.`,
          strFailCause: 'swallowed by the liquefying peat marsh',
          escapeText: (n, loc) =>
            `${n} leaps from root hammock to root hammock and clears ${loc} cleanly.`,
          secondaryEffect: 'sinkhole_pull',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: "Will-o'-the-Wisp Methane Ignition",
          bannerKey: 'bayou_wisp_fire',
          effectKind: 'fire',
          verbDeath: "engulfed by blue swamp flames in the Will-o'-the-Wisp Methane Ignition",
          introText:
            "Pockets of marsh methane catch spark across the Sinking Peat Marsh—ghostly blue-green sheets of fire race over the reeds in a Will-o'-the-Wisp Methane Ignition!",
          failDetail: (n) =>
            `${n} is trapped in a sudden flash of ghostly blue fire and burned alive over the bog.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives through wet mud fleeing ${loc}, suffering blistering methane burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints along a flooded ditch and escapes ${loc} before the blue flames close in.`,
          secondaryEffect: 'fever_miasma',
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Rising Blackwater & Gator Mutt Swarm',
        bannerKey: 'bayou_final_gator_flood',
        intro:
          'Floodgates roar open across the swamp—blackwater rises rapidly, teeming with armored bayou gator mutts, forcing every remaining tribute onto the roof of the Sunken Gazebo!',
        failText: 'is dragged beneath the rising blackwater by bayou gator mutts',
        cause: 'devoured by bayou gator mutts in the rising blackwater',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the gator-infested blackwater below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Losing footing on the slick shingles, ${v} slides off ${corn} straight into the gator-infested blackwater, where armored jaws drag ${obj} under.`,
        edgeHazardCauseNoun: 'the bayou gator mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the bayou gator mutts',
      },
      {
        id: 'mutts',
        title: 'Dread-Jaw Leviathan Pack',
        bannerKey: 'bayou_final_leviathans',
        intro:
          'Massive Dread-Jaw Leviathan Gators surge out of every foggy creek, herding all remaining survivors onto the elevated Sunken Gazebo!',
        failText: 'is ambushed in the fog and crushed by a Dread-Jaw Leviathan Gator',
        cause: 'crushed by a Dread-Jaw Leviathan Gator',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snapping Dread-Jaw Leviathans below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} crashes off the railing of ${corn} into the waiting Dread-Jaw Leviathans below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Dread-Jaw Leviathan Gators',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Dread-Jaw Leviathans',
      },
      {
        id: 'dome',
        title: 'Closing Bog-Fever Blood Mist',
        bannerKey: 'bayou_final_blood_mist',
        intro:
          'A blistering crimson wall of corrosive swamp miasma rolls inward from every cypress bank, leaving only the elevated Sunken Gazebo breathable!',
        failText: 'is consumed by the blistering wall of corrosive bayou blood-mist',
        cause: 'killed by the closing bayou blood-mist',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'birds',
        title: 'Carrion Swamp-Hawk Frenzy',
        bannerKey: 'bayou_final_swamp_hawks',
        intro:
          'Hundreds of razor-taloned Carrion Swamp-Hawks erupt from the moss canopy, driving every surviving tribute to take refuge at the Sunken Gazebo!',
        failText: 'is blinded and shredded by the diving swarm of Carrion Swamp-Hawks',
        cause: 'shredded by Carrion Swamp-Hawks in the final siege',
        useStr: false,
        hasEdgeHazard: false,
      },
    ],
  },

  cavern: {
    id: 'cavern',
    name: 'Subterranean Crystal Cavern',
    tagline: 'Quartz pillars, echo-labyrinths, and glowing fungi',
    description:
      'A vast underground cathedral of glowing quartz and pitch-black chasms. Rain becomes subterranean cave-drafts & tremors, echoes carry sound across chambers, and INT 2+ tributes can fashion Bioluminescent Lanterns.',
    locationLabels: {
      cornucopia: 'Quartz Pillar',
      forest: 'Stalagmite Labyrinth',
      field: 'Bioluminescent Fungus Grove',
      lake: 'Underground River',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Quartz Pillar',
      forest: 'the Stalagmite Labyrinth',
      field: 'the Bioluminescent Fungus Grove',
      lake: 'the Underground River',
    },
    locationDescriptions: {
      cornucopia: 'Glowing crystal dais & mining caches',
      forest: 'Jagged stalagmites & echoing tunnels',
      field: 'Luminous mushroom beds & spore vents',
      lake: 'Ice-cold subterranean river & grotto',
    },
    locationIcons: {
      cornucopia: 'sparkles',
      forest: 'mountain',
      field: 'leaf',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'theme_cavern',
      forest: 'cavern_labyrinth',
      field: 'cavern_fungus',
      lake: 'cavern_river',
    },
    terrain: {
      climbFeatureNoun: 'towering quartz spire',
      climbActionVerb: 'scales a towering quartz spire',
      perchSpotPhrase: 'perched atop the glowing crystal spire',
      perchInPhrase: 'on the quartz ledge',
      perchUpPhrase: 'up on the crystal ridge',
      perchBelowPhrase: 'in the echoing shadows below',
      perchWatchTarget: 'the glittering stalagmite ledge above',
      bluntImpactProp: 'a jagged limestone stalagmite',
      scavengeStashSpot: 'tucked inside a glowing geode alcove',
      scavengeWeaponSpot: 'wedged between fractured quartz crystals',
      stealthBonus: 0.06,
      sponsorPriority: 'antidote',
      craftingNote: 'Bioluminescent Lanterns counter cave gloom & reveal ambushes',
    },
    accentHex: '#A855F7',
    dayOverlayTint: 'rgba(88, 28, 135, 0.14)',
    nightOverlayTint: 'rgba(30, 10, 60, 0.30)',
    randomEncounterMultiplier: 1.2,
    predatorEncounterWeightMultiplier: 1.35,
    weatherMultipliers: { rain: 0.5, heatwave: 0.1, freezing: 1.4, fog: 2.0 },
    scarcity: {
      foodHuntMultiplier: 0.85,
      waterSearchMultiplier: 1.15,
      lakeWaterSource: 'the Underground River',
      otherWaterSource: 'mineral water dripping down limestone stalactites',
    },
    huntingGame: {
      large: { singular: 'pale cave deer', plural: 'pale cave deer', article: 'a', lbs: 60 },
      small: { singular: 'blind cave salamander', plural: 'blind cave salamanders', article: 'a', lbs: 4 },
      bird: { singular: 'giant fruit bat', plural: 'giant fruit bats', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'pale cave deer', plural: 'pale cave deer', article: 'a', lbs: 60 },
        { singular: 'cavern rock-badger', plural: 'cavern rock-badgers', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'blind cave salamander', plural: 'blind cave salamanders', article: 'a', lbs: 4 },
        { singular: 'albino cavern fish', plural: 'albino cavern fish', article: 'an', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'giant fruit bat', plural: 'giant fruit bats', article: 'a', lbs: 5 },
        { singular: 'grotto swiftlet', plural: 'grotto swiftlets', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'pale crystal-fang spider',
        encounterIntro: 'a translucent crystal-fang spider dropping silently from a stalactite',
        deathCause: 'bitten by a venomous crystal-fang spider',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'blind echo-bat swarm',
        encounterVerb: 'shreds',
        deathCause: 'torn apart by a shrieking echo-bat swarm',
        meatLbs: 45,
        combatScore: 4,
      },
      bear: {
        name: 'armored rock-crawler mutt',
        encounterVerb: 'crushes',
        deathCause: 'crushed and devoured by an armored rock-crawler mutt',
        meatLbs: 90,
        combatScore: 6,
        specialTrait: 'constrict',
      },
      bloodMoonApex: {
        name: 'Abyssal Echo-Stalker',
        plural: 'Abyssal Echo-Stalkers',
        bloodCrazedLabel: 'shrieking Abyssal Echo-Stalker',
        leapIntro: 'A towering, sightless Abyssal Echo-Stalker drops from the cavern vault with an ear-splitting screech',
        deathCause: 'torn apart by an Abyssal Echo-Stalker',
        fleeDeathCause: 'hunted down by sound by an Abyssal Echo-Stalker',
        woundVerb: 'slashes',
        meatLbs: 70,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'pale crystal-fang spider',
          encounterIntro: 'a translucent crystal-fang spider dropping silently from a stalactite',
          deathCause: 'bitten by a venomous crystal-fang spider',
          ambushStyle: 'venom',
        },
        {
          name: 'subterranean pit viper',
          encounterIntro: 'an albino subterranean pit viper coiled around a glowing mushroom',
          deathCause: 'bitten by an albino subterranean pit viper',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'blind echo-bat swarm',
          encounterVerb: 'shreds',
          deathCause: 'torn apart by a shrieking echo-bat swarm',
          meatLbs: 45,
          combatScore: 4,
        },
        {
          name: 'cavern burrow-hound',
          encounterVerb: 'mauls',
          deathCause: 'mauled by a cavern burrow-hound',
          meatLbs: 65,
          combatScore: 4,
          specialTrait: 'pounce',
        },
      ],
      bears: [
        {
          name: 'armored rock-crawler mutt',
          encounterVerb: 'crushes',
          deathCause: 'crushed and devoured by an armored rock-crawler mutt',
          meatLbs: 90,
          combatScore: 6,
          specialTrait: 'constrict',
        },
        {
          name: 'giant grotto bear',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a giant grotto bear',
          meatLbs: 110,
          combatScore: 6,
        },
      ],
    },
    hazards: {
      quicksandName: 'hidden subterranean chasm',
      quicksandDeathCause: 'plunged into a hidden subterranean chasm',
      trackerJackersName: 'shrieking echo-hornet hive',
      jabberJaysName: 'whispering acoustic crystal gallery',
      poisonBerriesName: 'glowing violet death-cap mushrooms',
      poisonShortName: 'death-cap',
      edibleForageName: 'sweet amber glow-caps',
      suspiciousForageName: 'pulsing violet death-cap mushrooms',
      gamemakerLabels: {
        snake: 'Crystal-Fang Spider',
        quicksand: 'Subterranean Chasm',
        trackerJackers: 'Echo-Hornet Hive',
        jabberJays: 'Acoustic Crystal Gallery',
        poisonBerries: 'Death-Cap Mushrooms',
      },
      memorialOfferings: {
        scatter: 'glowing fragments of amethyst quartz',
        cover: 'a ring of luminous blue cave moss',
        wreath: 'a halo of pale cavern blossoms',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'tornado',
          loc: 'forest',
          eventName: 'Ceiling Cave-In',
          bannerKey: 'cavern_cave_in',
          effectKind: 'collapse',
          verbDeath: 'crushed beneath falling stalactites in a Ceiling Cave-In',
          introText:
            'Explosive charges shake the cavern roof—giant stalactites shear loose across the Stalagmite Labyrinth in a deafening Ceiling Cave-In!',
          failDetail: (n) =>
            `${n} is pinned and crushed beneath tons of shattering limestone and quartz.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} dives through a narrow tunnel out of ${loc}, clipped by falling rock that fractures ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} weaves between plunging stalactites and escapes ${loc} unscathed.`,
          secondaryEffect: 'cave_in',
        },
        {
          id: 'glass_downdraft',
          loc: 'forest',
          eventName: 'Sonic Quartz Resonance Shatter',
          bannerKey: 'cavern_sonic_shatter',
          effectKind: 'glass_storm',
          verbDeath: 'pierced by exploding crystal needles during the Sonic Quartz Resonance Shatter',
          introText:
            'A piercing resonant frequency reverberates through the Stalagmite Labyrinth—massive quartz spires detonate into blinding bursts of crystal shrapnel!',
          failDetail: (n) =>
            `${n} is impaled by dozens of razor-sharp quartz shards as a nearby pillar explodes.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} crouches behind limestone boulders fleeing ${loc}, sliced across ${p} ${part} by exploding quartz fragments.`,
          escapeText: (n, loc) =>
            `${n} sprints through a damp basalt arch and clears ${loc} ahead of the resonance wave.`,
          secondaryEffect: 'glass_shrapnel',
        },
      ],
      lake: [
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Flash Subterranean Flood',
          bannerKey: 'cavern_flash_flood',
          effectKind: 'tidal',
          verbDeath: 'swept into a pitch-black siphon by the Flash Subterranean Flood',
          introText:
            'Hidden sluices burst open upstream—a violent torrent surges through the Underground River chamber in a Flash Subterranean Flood!',
          failDetail: (n) =>
            `${n} is slammed against jagged cave walls and dragged underwater into a submerged siphon.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} clings to a crystal outcrop above the roaring current and climbs out of ${loc}.`,
          strFailText: (n) =>
            `${n} loses their grip in the icy torrent and is dragged under for good.`,
          strFailCause: 'drowned in the Flash Subterranean Flood',
          escapeText: (n, loc) =>
            `${n} scrambles up a high mineral shelf and clears ${loc} dry.`,
          secondaryEffect: 'ice_plunge',
        },
        {
          id: 'cryo_geyser',
          loc: 'lake',
          eventName: 'Thermal Vent Scalding Mist',
          bannerKey: 'cavern_vent_mist',
          effectKind: 'cryo_geyser',
          verbDeath: 'scalded and suffocated inside the Thermal Vent Scalding Mist',
          introText:
            'Deep fissures beneath the Underground River hiss open, filling the grotto with blinding, blisteringly hot mineral vapor in a Thermal Vent Scalding Mist!',
          failDetail: (n) =>
            `${n} is engulfed by a boiling subterranean vapor jet and collapses dead along the slick rock.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} crawls below the rising steam escaping ${loc}, suffering painful thermal burns along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} follows a cool side-draft out of ${loc} completely unharmed.`,
          secondaryEffect: 'alkali_scald',
        },
      ],
      field: [
        {
          id: 'acidic_fog',
          loc: 'field',
          eventName: 'Choking Spore Bloom',
          bannerKey: 'cavern_spores',
          effectKind: 'spores',
          verbDeath: 'overwhelmed by toxic fungal spores in the Choking Spore Bloom',
          introText:
            'Giant mushroom caps across the Bioluminescent Fungus Grove rupture simultaneously, unleashing a swirling violet Choking Spore Bloom!',
          failDetail: (n) =>
            `${n} inhales a blinding cloud of luminescent spores and collapses in violent convulsions.`,
          injuryKind: 'poison',
          injuryText: (n, p, part, loc) =>
            `${n} sprints gasping out of ${loc}, coughing violently as caustic fungal spores blister ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} holds their breath and dashes out of ${loc} before the spores settle.`,
          secondaryEffect: 'spore_poison',
        },
        {
          id: 'monkey_mutts',
          loc: 'field',
          eventName: 'Blind Echo-Bat Stampede',
          bannerKey: 'cavern_bat_stampede',
          effectKind: 'swarm',
          verbDeath: 'shredded in the dark by the Blind Echo-Bat Stampede',
          introText:
            'High-pitched ultrasonic pulses flush tens of thousands of razor-fanged cave bats out of the vault in a roaring Blind Echo-Bat Stampede across the Bioluminescent Fungus Grove!',
          failDetail: (n) =>
            `${n} is knocked flat and torn apart by the shrieking, leathery torrent of blind echo-bats.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} ducks beneath giant mushroom caps fleeing ${loc}, clawed and bitten across ${p} ${part} by swooping bats.`,
          escapeText: (n, loc) =>
            `${n} drops silent behind a glowing boulder and escapes ${loc} unscathed.`,
          secondaryEffect: 'ant_swarm',
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Collapsing Vault & Rising Abyssal Flood',
        bannerKey: 'cavern_final_vault_flood',
        intro:
          'The outer caverns begin collapsing inward while icy subterranean floodwaters surge across the floor—driving every survivor atop the central Quartz Pillar!',
        failText: 'is crushed by the collapsing cavern roof and swept into the dark flood',
        cause: 'killed in the final subterranean vault collapse',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the churning subterranean chasm flood below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and off balance, ${v} slips off the slick facets of ${corn} and plunges into the dark subterranean torrent below, which drags ${obj} into the abyss.`,
        edgeHazardCauseNoun: 'the subterranean flood chasm',
        mercyKillEnabled: false,
      },
      {
        id: 'mutts',
        title: 'Abyssal Echo-Stalker Swarm',
        bannerKey: 'cavern_final_echo_stalkers',
        intro:
          'Dozens of sightless Abyssal Echo-Stalkers pour from the dark outer tunnels, converging on every footstep until only the glowing Quartz Pillar stands clear!',
        failText: 'is tracked by sound and torn apart by Abyssal Echo-Stalkers',
        cause: 'torn apart by Abyssal Echo-Stalkers',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the shrieking Abyssal Echo-Stalkers below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Staggering back, ${v} tumbles off ${corn} straight into the waiting Abyssal Echo-Stalkers below, who shred ${obj} in the dark.`,
        edgeHazardCauseNoun: 'the Abyssal Echo-Stalkers',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Abyssal Echo-Stalkers',
      },
      {
        id: 'dome',
        title: 'Resonant Crystal Shatter Dome',
        bannerKey: 'cavern_final_crystal_dome',
        intro:
          'A deafening harmonic wave detonates crystal formations from the outer walls inward, driving every surviving tribute onto the central Quartz Pillar!',
        failText: 'is impaled by exploding crystal shards in the collapsing outer tunnels',
        cause: 'impaled by the Resonant Crystal Shatter Dome',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'birds',
        title: 'Vampiric Cave-Bat Cyclone',
        bannerKey: 'cavern_final_bat_swarm',
        intro:
          'A screeching black cyclone of fanged vampiric cave-bats pours down from the vaulted ceiling, herding every survivor onto the illuminated Quartz Pillar!',
        failText: 'is swarmed and bled dry by the screeching vampiric cave-bat cyclone',
        cause: 'devoured by the final vampiric cave-bat cyclone',
        useStr: false,
        hasEdgeHazard: false,
      },
    ],
  },

  alpine: {
    id: 'alpine',
    name: 'High-Altitude Alpine Peaks',
    tagline: 'Sheer cliffs, glacial tarns, and howling summit winds',
    description:
      'A jagged mountain range where thin air, freezing ridges, and sheer drop-offs punish missteps. Snowfall and ridge lightning strike often, cliff chases are deadlier, and INT 2+ tributes can craft Climbing Crampons.',
    locationLabels: {
      cornucopia: 'Summit Altar',
      forest: 'Pine Cliffside',
      field: 'Wind-Scoured Ridge',
      lake: 'Glacial Tarn',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Summit Altar',
      forest: 'the Pine Cliffside',
      field: 'the Wind-Scoured Ridge',
      lake: 'the Glacial Tarn',
    },
    locationDescriptions: {
      cornucopia: 'High-altitude stone plateau & climbing packs',
      forest: 'Steep timberline pines & sheer ledges',
      field: 'Exposed granite ridges & rockslide chutes',
      lake: 'Ice-rimmed alpine lake & meltwater falls',
    },
    locationIcons: {
      cornucopia: 'mountain',
      forest: 'trees',
      field: 'compass',
      lake: 'snowflake',
    },
    locationBannerKeys: {
      cornucopia: 'theme_alpine',
      forest: 'alpine_cliffside',
      field: 'alpine_ridge',
      lake: 'alpine_tarn',
    },
    terrain: {
      climbFeatureNoun: 'sheer granite crag',
      climbActionVerb: 'scales a sheer granite crag',
      perchSpotPhrase: 'perched high on the granite overhang',
      perchInPhrase: 'on the cliff ledge',
      perchUpPhrase: 'up on the granite crag',
      perchBelowPhrase: 'along the narrow scree trail below',
      perchWatchTarget: 'the high granite overhang',
      bluntImpactProp: 'a sharp granite boulder',
      scavengeStashSpot: 'wedged beneath a snow-dusted boulder',
      scavengeWeaponSpot: 'tucked inside a wind-carved rock fissure',
      stealthBonus: -0.02,
      sponsorPriority: 'warmth',
      craftingNote: 'Climbing Crampons prevent cliff slips & boost chase escape odds',
    },
    accentHex: '#60A5FA',
    dayOverlayTint: 'rgba(147, 197, 253, 0.08)',
    nightOverlayTint: 'rgba(15, 23, 42, 0.25)',
    randomEncounterMultiplier: 1.05,
    predatorEncounterWeightMultiplier: 1.2,
    weatherMultipliers: { rain: 1.5, heatwave: 0.1, freezing: 2.3, fog: 1.5 },
    scarcity: {
      foodHuntMultiplier: 0.9,
      waterSearchMultiplier: 1.05,
      lakeWaterSource: 'the icy Glacial Tarn',
      otherWaterSource: 'a rushing snowmelt cascade',
    },
    huntingGame: {
      large: { singular: 'alpine ibex', plural: 'alpine ibex', article: 'an', lbs: 60 },
      small: { singular: 'mountain marmot', plural: 'mountain marmots', article: 'a', lbs: 4 },
      bird: { singular: 'snow ptarmigan', plural: 'snow ptarmigans', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'alpine ibex', plural: 'alpine ibex', article: 'an', lbs: 60 },
        { singular: 'mountain chamois', plural: 'mountain chamois', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'mountain marmot', plural: 'mountain marmots', article: 'a', lbs: 4 },
        { singular: 'alpine pika', plural: 'alpine pikas', article: 'an', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'snow ptarmigan', plural: 'snow ptarmigans', article: 'a', lbs: 5 },
        { singular: 'ridge grouse', plural: 'ridge grouse', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'alpine frost viper',
        encounterIntro: 'an alpine frost viper sunning on a slate ledge',
        deathCause: 'bitten by a venomous alpine frost viper',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'giant golden condor mutt',
        encounterVerb: 'rakes',
        deathCause: 'carried off and dropped by a giant condor mutt',
        meatLbs: 55,
        combatScore: 4,
      },
      bear: {
        name: 'alpine cougar mutt',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by an alpine cougar mutt',
        meatLbs: 85,
        combatScore: 6,
        specialTrait: 'pounce',
      },
      bloodMoonApex: {
        name: 'Summit Yeti-Hound',
        plural: 'Summit Yeti-Hounds',
        bloodCrazedLabel: 'frenzied Summit Yeti-Hound',
        leapIntro: 'A towering, white-furred Summit Yeti-Hound bounds down the sheer cliff face',
        deathCause: 'mauled to death by a Summit Yeti-Hound',
        fleeDeathCause: 'hurled from a ridge by a Summit Yeti-Hound',
        woundVerb: 'slams and claws',
        meatLbs: 75,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'alpine frost viper',
          encounterIntro: 'an alpine frost viper sunning on a slate ledge',
          deathCause: 'bitten by a venomous alpine frost viper',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'giant golden condor mutt',
          encounterVerb: 'rakes',
          deathCause: 'carried off and dropped by a giant condor mutt',
          meatLbs: 55,
          combatScore: 4,
        },
        {
          name: 'horned ridge ram',
          encounterVerb: 'rams',
          deathCause: 'rammed off a ledge by a horned ridge ram',
          meatLbs: 70,
          combatScore: 4,
        },
      ],
      bears: [
        {
          name: 'alpine cougar mutt',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by an alpine cougar mutt',
          meatLbs: 85,
          combatScore: 6,
          specialTrait: 'pounce',
        },
        {
          name: 'silverback mountain grizzly',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a mountain grizzly',
          meatLbs: 115,
          combatScore: 6,
          specialTrait: 'frost_bite',
        },
      ],
    },
    hazards: {
      quicksandName: 'crumbling scree cliff-edge',
      quicksandDeathCause: 'plunged down a crumbling scree cliff-edge',
      trackerJackersName: 'mountain hornet crevice',
      jabberJaysName: 'howling canyon wind-echoes',
      poisonBerriesName: 'purple monkshood roots',
      poisonShortName: 'monkshood',
      edibleForageName: 'wild alpine bilberries',
      suspiciousForageName: 'hooded purple monkshood flowers',
      disabledHazards: ['jabber_jays'],
      gamemakerLabels: {
        snake: 'Alpine Frost Viper',
        quicksand: 'Scree Cliff-Edge',
        trackerJackers: 'Mountain Hornets',
        jabberJays: 'Canyon Wind-Echoes',
        poisonBerries: 'Monkshood Roots',
      },
      memorialOfferings: {
        scatter: 'white edelweiss blossoms',
        cover: 'a cairn of stacked alpine slate',
        wreath: 'a braided crown of high-mountain pine',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'tornado',
          loc: 'forest',
          eventName: 'Thundering Granite Rockslide',
          bannerKey: 'alpine_rockslide',
          effectKind: 'avalanche',
          verbDeath: 'crushed by a Thundering Granite Rockslide',
          introText:
            'The cliffside above the Pine Cliffside shears away—house-sized boulders cascade through the timber in a Thundering Granite Rockslide!',
          failDetail: (n) =>
            `${n} is struck by a tumbling granite slab and buried beneath tons of splintered stone.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} leaps clear of the boulder path out of ${loc}, clipped by flying granite that fractures ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints along an upper switchback and clears ${loc} completely unharmed.`,
          secondaryEffect: 'avalanche_crush',
        },
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Timberline Snow-Slab Avalanche',
          bannerKey: 'alpine_avalanche',
          effectKind: 'avalanche',
          verbDeath: 'buried alive beneath the Timberline Snow-Slab Avalanche',
          introText:
            'A cannon boom echoes off the peaks—an overhanging snow cornice fractures and thunders through the Pine Cliffside in a Timberline Snow-Slab Avalanche!',
          failDetail: (n) =>
            `${n} is swept off the slope and entombed beneath twenty feet of concrete-hard snow.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} braces behind a stout alpine pine and digs free of the snow-slab, escaping ${loc} battered and frozen.`,
          strFailText: (n) =>
            `${n} is swept cleanly off their feet by the rushing snow wall and suffocated beneath the drift.`,
          strFailCause: 'buried alive in the Timberline Snow-Slab Avalanche',
          escapeText: (n, loc) =>
            `${n} traverses laterally onto bare granite and clears ${loc} untouched.`,
          secondaryEffect: 'avalanche_crush',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Gale-Force Summit Whiteout',
          bannerKey: 'alpine_whiteout',
          effectKind: 'blizzard',
          verbDeath: 'frozen solid during the Gale-Force Summit Whiteout',
          introText:
            'Hurricane-strength freezing gusts tear across the Glacial Tarn, blinding every tribute in a Gale-Force Summit Whiteout!',
          failDetail: (n) =>
            `${n} loses all visibility in the roaring sleet and freezes stiff beside the tarn.`,
          injuryKind: 'hypothermia',
          injuryText: (n, _p, _part, loc) =>
            `${n} fights through blinding sleet out of ${loc}, staggering away with biting hypothermia.`,
          escapeText: (n, loc) =>
            `${n} drops behind a granite windbreak and makes it out of ${loc} intact.`,
          secondaryEffect: 'hypothermia_chill',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Glacial Tarn Dam Burst',
          bannerKey: 'alpine_dam_burst',
          effectKind: 'tidal',
          verbDeath: 'swept over the cliffs by the freezing Glacial Tarn Dam Burst',
          introText:
            'The moraine ice-wall holding back the Glacial Tarn shatters—a roaring cascade of meltwater and jagged ice blocks explodes across the basin in a Glacial Tarn Dam Burst!',
          failDetail: (n) =>
            `${n} is battered by tumbling ice slabs and dragged over a rocky drop-off in the freezing flood.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} wedges into a granite crevice above the icy torrent and climbs out of ${loc} shivering.`,
          strFailText: (n) =>
            `${n} is ripped off the trail by the ice-choked floodwater and dashed against the boulders.`,
          strFailCause: 'swept away in the Glacial Tarn Dam Burst',
          escapeText: (n, loc) =>
            `${n} scrambles high up the moraine wall and clears ${loc} dry.`,
          secondaryEffect: 'ice_plunge',
        },
      ],
      field: [
        {
          id: 'glass_lightning',
          loc: 'field',
          eventName: 'Lightning Ridge Storm',
          bannerKey: 'alpine_lightning',
          effectKind: 'glass_lightning',
          verbDeath: 'vaporized on the exposed peak by the Lightning Ridge Storm',
          introText:
            'Charged thunderheads slam straight into the Wind-Scoured Ridge—rapid-fire bolts strike every exposed stone crest in a Lightning Ridge Storm!',
          failDetail: (n) =>
            `${n} is struck squarely on the open ridge by a blinding bolt of high-altitude lightning.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles off the ridge out of ${loc}, thrown sideways by a nearby bolt that scorches ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} drops low off the granite spine and escapes ${loc} unscathed.`,
          secondaryEffect: 'arc_shock',
        },
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Razor Ice-Pellet Squall',
          bannerKey: 'alpine_hail_squall',
          effectKind: 'blizzard',
          verbDeath: 'battered to death on the ridge by the Razor Ice-Pellet Squall',
          introText:
            'Katabatic winds scream across the Wind-Scoured Ridge, blasting fist-sized jagged hailstones horizontally in a brutal Razor Ice-Pellet Squall!',
          failDetail: (n) =>
            `${n} is knocked unconscious by a barrage of jagged alpine hail and freezes on the exposed stone.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} hunches down and sprints off ${loc}, bruised and fractured along ${p} ${part} by wind-whipped ice pellets.`,
          escapeText: (n, loc) =>
            `${n} slips beneath a sheltered rock overhang and clears ${loc} without injury.`,
          secondaryEffect: 'hypothermia_chill',
        },
      ],
    },
    finalEvents: [
      {
        id: 'blizzard',
        title: 'Hurricane Summit Gale & Crumbling Crags',
        bannerKey: 'alpine_final_gale',
        intro:
          'Roaring hurricane-force summit winds shear away the outer mountain trails, driving every remaining tribute onto the narrow granite shelf of the Summit Altar!',
        failText: 'is torn off the freezing ridge by hurricane gusts and hurled into the abyss',
        cause: 'swept off the mountain by the final summit gale',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the sheer freezing precipice below',
        edgeHazardSlipTail: (v, _obj, corn) =>
          `Staggering in the howling gale, ${v} slips off the icy edge of ${corn} and plunges down the sheer mountain precipice, vanishing into the clouds below.`,
        edgeHazardCauseNoun: 'the sheer summit precipice',
        mercyKillEnabled: false,
      },
      {
        id: 'birds',
        title: 'Giant Condor Mutt Flock',
        bannerKey: 'alpine_final_condors',
        intro:
          'Screaming flocks of armored giant condor mutts dive from the peaks, herding every surviving tribute to the Summit Altar!',
        failText: 'is snatched off the ridge and torn apart by giant condor mutts',
        cause: 'mauled by giant condor mutts in the final siege',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'dome',
        title: 'Closing Glacial Ice Wall',
        bannerKey: 'alpine_final_ice_wall',
        intro:
          'A towering, crackling wall of flash-frozen glacial ice advances inward from the surrounding ridges, trapping every survivor atop the Summit Altar!',
        failText: 'is entombed solid inside the advancing glacial ice wall',
        cause: 'frozen solid by the closing glacial ice wall',
        useStr: true,
        hasEdgeHazard: false,
      },
      {
        id: 'mutts',
        title: 'Frost-Tusk Yeti Pack',
        bannerKey: 'alpine_final_yetis',
        intro:
          'Towering, snow-blind Frost-Tusk Yeti mutts haul themselves over every cliff face, herding all remaining survivors onto the Summit Altar!',
        failText: 'is crushed against the granite cliff by a charging Frost-Tusk Yeti',
        cause: 'crushed by Frost-Tusk Yeti mutts in the final siege',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the roaring Frost-Tusk Yetis climbing the rim below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Staggering on slick frost, ${v} slips off ${corn} straight into the waiting Frost-Tusk Yetis below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Frost-Tusk Yeti mutts',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Frost-Tusk Yetis',
      },
    ],
  },

  biodome: {
    id: 'biodome',
    name: 'Sunken Glass Biodome',
    tagline: 'Deep-sea glass observatory, hydroponics scrubbers, sonar dock & live conduits',
    description:
      'A sleek Capitol underwater observatory beneath the ocean floor. Natural game is scarce—ration lockers and sponsors sustain survivors—while electrical conduits arc through metal armor and INT 2+ tributes can rig Shock-Coils.',
    locationLabels: {
      cornucopia: 'Central Airlock',
      forest: 'Hydroponics & Oxygen Scrubber Bay',
      field: 'Sonar Observation Deck & Submersible Dock',
      lake: 'Flooded Trench',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Central Airlock',
      forest: 'the Hydroponics & Oxygen Scrubber Bay',
      field: 'the Sonar Observation Deck',
      lake: 'the Flooded Trench',
    },
    locationDescriptions: {
      cornucopia: 'Pressurized steel hub & Capitol gear',
      forest: 'Pressurized algae bioreactors, grow-tubes & O2 scrubbers',
      field: 'Panoramic deep-sea sonar deck, ballast controls & mini-sub bay',
      lake: 'Deep flooded basin & live power lines',
    },
    locationIcons: {
      cornucopia: 'hexagon',
      forest: 'microscope',
      field: 'compass',
      lake: 'waves',
    },
    locationBannerKeys: {
      cornucopia: 'theme_biodome',
      forest: 'biodome_kelp',
      field: 'biodome_walkway',
      lake: 'biodome_trench',
    },
    terrain: {
      climbFeatureNoun: 'overhead steel catwalk',
      climbActionVerb: 'hauls up onto an overhead steel catwalk',
      perchSpotPhrase: 'crouched along the steel catwalk',
      perchInPhrase: 'on the steel catwalk',
      perchUpPhrase: 'up on the overhead catwalk',
      perchBelowPhrase: 'on the flooded deck below',
      perchWatchTarget: 'the overhead steel catwalk',
      bluntImpactProp: 'a pressurized titanium bulkhead',
      scavengeStashSpot: 'inside an unlocked emergency ration locker',
      scavengeWeaponSpot: 'inside a shattered Capitol equipment cabinet',
      stealthBonus: 0.04,
      sponsorPriority: 'armor_med',
      craftingNote: 'Rigged Shock-Coils add +1 combat vs Tier 2+ armored foes',
    },
    accentHex: '#0EA5E9',
    dayOverlayTint: 'rgba(2, 132, 199, 0.12)',
    nightOverlayTint: 'rgba(7, 25, 52, 0.28)',
    randomEncounterMultiplier: 1.15,
    predatorEncounterWeightMultiplier: 1.1,
    weatherMultipliers: { rain: 0.6, heatwave: 0.2, freezing: 1.1, fog: 1.4 },
    scarcity: {
      foodHuntMultiplier: 0.82,
      waterSearchMultiplier: 1.35,
      needsMode: 'scavenge',
      lakeWaterSource: 'a freshwater filtration tap near the Flooded Trench',
      otherWaterSource: 'a leaking desalination pipe along the bulkhead',
    },
    huntingGame: {
      large: { singular: 'tank-bred sea bass', plural: 'tank-bred sea bass', article: 'a', lbs: 60 },
      small: { singular: 'biodome rock lobster', plural: 'biodome rock lobsters', article: 'a', lbs: 4 },
      bird: { singular: 'captive dome penguin', plural: 'captive dome penguins', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'tank-bred sea bass', plural: 'tank-bred sea bass', article: 'a', lbs: 60 },
        { singular: 'escaped sturgeon', plural: 'escaped sturgeons', article: 'an', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'biodome rock lobster', plural: 'biodome rock lobsters', article: 'a', lbs: 4 },
        { singular: 'kelp-tank crab', plural: 'kelp-tank crabs', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'captive dome penguin', plural: 'captive dome penguins', article: 'a', lbs: 5 },
        { singular: 'aviary puffin', plural: 'aviary puffins', article: 'an', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'electric eel mutt',
        encounterIntro: 'a crackling electric eel mutt lunging out of a flooded conduit',
        deathCause: 'electrocuted by an electric eel mutt',
        ambushStyle: 'sting',
      },
      boar: {
        name: 'razor barracuda school',
        encounterVerb: 'shreds',
        deathCause: 'torn apart in the shallows by a razor barracuda school',
        meatLbs: 55,
        combatScore: 4,
      },
      bear: {
        name: 'armored moray mutt',
        encounterVerb: 'savages',
        deathCause: 'dragged under and mauled by an armored moray mutt',
        meatLbs: 85,
        combatScore: 6,
        specialTrait: 'constrict',
      },
      bloodMoonApex: {
        name: 'Abyssal Kraken-Mutt',
        plural: 'Abyssal Kraken-Mutts',
        bloodCrazedLabel: 'bioluminescent Abyssal Kraken-Mutt',
        leapIntro: 'A sprawling Abyssal Kraken-Mutt hauls itself onto the walkway with barbed tentacles',
        deathCause: 'crushed and dragged under by an Abyssal Kraken-Mutt',
        fleeDeathCause: 'ensnared in the dark by an Abyssal Kraken-Mutt',
        woundVerb: 'lashes and crushes',
        meatLbs: 75,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'electric eel mutt',
          encounterIntro: 'a crackling electric eel mutt lunging out of a flooded conduit',
          deathCause: 'electrocuted by an electric eel mutt',
          ambushStyle: 'sting',
        },
        {
          name: 'venomous lionfish mutt',
          encounterIntro: 'a spiny lionfish mutt darting through ankle-deep runoff',
          deathCause: 'envenomed by a lionfish mutt',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'razor barracuda school',
          encounterVerb: 'shreds',
          deathCause: 'torn apart in the shallows by a razor barracuda school',
          meatLbs: 55,
          combatScore: 4,
        },
        {
          name: 'automated dive-drone',
          encounterVerb: 'slashes',
          deathCause: 'cut down by a malfunctioning Capitol dive-drone',
          meatLbs: 0,
          combatScore: 5,
        },
      ],
      bears: [
        {
          name: 'armored moray mutt',
          encounterVerb: 'savages',
          deathCause: 'dragged under and mauled by an armored moray mutt',
          meatLbs: 85,
          combatScore: 6,
          specialTrait: 'constrict',
        },
      ],
    },
    hazards: {
      quicksandName: 'sucking ballast intake drain',
      quicksandDeathCause: 'pulled into a pressurized ballast intake drain',
      trackerJackersName: 'haywire micro-welder drone swarm',
      jabberJaysName: 'glitching sonar intercom loop',
      poisonBerriesName: 'leaking coolant ration vials',
      poisonShortName: 'coolant toxin',
      edibleForageName: 'sealed Capitol kelp-ration bars',
      suspiciousForageName: 'unlabeled glowing blue ration vials',
      disabledHazards: ['poison_berries', 'jabber_jays'],
      gamemakerLabels: {
        snake: 'Electric Eel Mutt',
        quicksand: 'Ballast Intake Drain',
        trackerJackers: 'Micro-Welder Drones',
        jabberJays: 'Sonar Intercom Loop',
        poisonBerries: 'Coolant Ration Vials',
      },
      memorialOfferings: {
        scatter: 'polished sea-glass shards',
        cover: 'a draped ribbon of shimmering kelp',
        wreath: 'a quiet ring of glowing bioluminescent algae',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'tidal_wave',
          loc: 'forest',
          eventName: 'Hull Breach Flood',
          bannerKey: 'biodome_breach',
          effectKind: 'tidal',
          verbDeath: 'swept away and crushed in the Hull Breach Flood',
          introText:
            'Warning klaxons blare as an outer acrylic pane shatters—high-pressure ocean water detonates through the Hydroponics & Oxygen Scrubber Bay in a Hull Breach Flood!',
          failDetail: (n) =>
            `${n} is slammed against a steel bulkhead by the crushing jet of seawater and drowned.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} grabs a bulkhead wheel, pulls themselves through the hatch, and escapes ${loc}.`,
          strFailText: (n) =>
            `${n} is swept backward by the pressurized wall of ocean water and crushed.`,
          strFailCause: 'drowned in the Hull Breach Flood',
          escapeText: (n, loc) =>
            `${n} sprints through the sealing bulkhead doors out of ${loc} just in time.`,
          secondaryEffect: 'ice_plunge',
        },
        {
          id: 'acidic_fog',
          loc: 'forest',
          eventName: 'Automated Bio-Sterilization Purge',
          bannerKey: 'biodome_sterilization',
          effectKind: 'acid_fog',
          verbDeath: 'dissolved and asphyxiated in the Automated Bio-Sterilization Purge',
          introText:
            'Overhead sanitation nozzles hiss open across the Hydroponics & Oxygen Scrubber Bay, flooding the glass bioreactor deck with stinging emerald chlorine vapor in an Automated Bio-Sterilization Purge!',
          failDetail: (n) =>
            `${n} collapses coughing against a sealed glass tank as the corrosive sterilization mist fills their lungs.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} forces open an emergency hatch fleeing ${loc}, suffering stinging chemical burns along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} holds their breath and sprints through a dry maintenance vent out of ${loc} unscathed.`,
          secondaryEffect: 'smog_corrode',
        },
      ],
      lake: [
        {
          id: 'glass_lightning',
          loc: 'lake',
          eventName: 'High-Voltage Short Circuit',
          bannerKey: 'biodome_arc',
          effectKind: 'arc_storm',
          verbDeath: 'electrocuted by the High-Voltage Short Circuit',
          introText:
            'Submerged power transformers blow across the Flooded Trench, sending lethal blue arcs dancing across the water in a High-Voltage Short Circuit!',
          failDetail: (n) =>
            `${n} is caught ankle-deep in electrified water as thousands of volts surge through them.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} leaps onto a dry catwalk out of ${loc}, jolted by an electrical arc that burns ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints along insulated deck plating and clears ${loc} unharmed.`,
          secondaryEffect: 'arc_shock',
        },
        {
          id: 'monkey_mutts',
          loc: 'lake',
          eventName: 'Submerged Kraken-Tentacle Ambush',
          bannerKey: 'biodome_tentacle_ambush',
          effectKind: 'mutts',
          verbDeath: 'dragged beneath the floor grates in the Submerged Kraken-Tentacle Ambush',
          introText:
            'Steel deck grates buckle upward across the Flooded Trench—barbed, bioluminescent tentacles erupt from the dark tank below in a Submerged Kraken-Tentacle Ambush!',
          failDetail: (n) =>
            `${n} is coiled by a barbed tentacle and dragged screaming down into the dark trench.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} wrenches free of a grasping tentacle and vaults clear of ${loc} bruised and panting.`,
          strFailText: (n) =>
            `${n} cannot break the crushing suction of the barbed tentacle and disappears beneath the water.`,
          strFailCause: 'dragged under in the Submerged Kraken-Tentacle Ambush',
          escapeText: (n, loc) =>
            `${n} sprints up an overhead steel ladder and clears ${loc} untouched.`,
          secondaryEffect: 'vine_snare',
        },
      ],
      field: [
        {
          id: 'glass_downdraft',
          loc: 'field',
          eventName: 'Depressurization Pull',
          bannerKey: 'biodome_depressurization',
          effectKind: 'glass_storm',
          verbDeath: 'shredded by imploding dome glass during the Depressurization Pull',
          introText:
            'Emergency vents blow open across the Sonar Observation Deck & Submersible Dock—screaming suction rips tempered viewport panels inward in a violent Depressurization Pull!',
          failDetail: (n) =>
            `${n} is dragged into the jagged glass vortex and sliced apart by flying shards.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} anchors to a handrail and claws out of ${loc}, slashed across ${p} ${part} by spinning dome glass.`,
          escapeText: (n, loc) =>
            `${n} dives behind a titanium blast door and escapes ${loc} unscathed.`,
          secondaryEffect: 'glass_downdraft',
        },
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Malfunctioning Security Turret Sweep',
          bannerKey: 'biodome_turret_sweep',
          effectKind: 'drones',
          verbDeath: 'cut down across the dock by the Malfunctioning Security Turret Sweep',
          introText:
            'Ceiling panels drop open above the Sonar Observation Deck & Submersible Dock—armed Capitol security drones ignite crimson targeting beams in a Malfunctioning Security Turret Sweep!',
          failDetail: (n) =>
            `${n} is pinned in the open glass corridor by intersecting laser sweeps and eliminated.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives behind a steel support stanchion fleeing ${loc}, grazed across ${p} ${part} by a searing security bolt.`,
          escapeText: (n, loc) =>
            `${n} rolls under a jammed blast shutter and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'drone_sweep',
        },
      ],
    },
    finalEvents: [
      {
        id: 'flood',
        title: 'Catastrophic Dome Fracture',
        bannerKey: 'biodome_final_fracture',
        intro:
          'Red emergency lights flash as outer dome bulkheads fracture one by one—crushing ocean water floods every chamber until only the pressurized Central Airlock remains dry!',
        failText: 'is sealed behind a failing bulkhead and drowned by the collapsing ocean dome',
        cause: 'drowned in the final catastrophic biodome fracture',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the electrified flooded trench surrounding the airlock',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Staggering on wet steel, ${v} tumbles off the raised deck of ${corn} into the electrified flooded trench below, where live currents and cold seawater claim ${obj}.`,
        edgeHazardCauseNoun: 'the electrified flooded trench',
        mercyKillEnabled: false,
      },
      {
        id: 'dome',
        title: 'Airlock Seal & Hunter-Drone Sweep',
        bannerKey: 'biodome_final_drones',
        intro:
          'Outer corridors lock down in pitch-black power failure while armed Capitol aquatic hunter drones sweep inward toward the illuminated Central Airlock!',
        failText: 'is cornered in the blackout corridors and eliminated by Capitol hunter drones',
        cause: 'eliminated by aquatic hunter drones in the final lockdown',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Abyssal Kraken Breach',
        bannerKey: 'biodome_final_kraken_siege',
        intro:
          'Shattered glass hatches admit slithering packs of bio-engineered Abyssal Kraken spawn, chasing every tribute back to the Central Airlock!',
        failText: 'is wrapped in barbed tentacles and dragged into the flooded abyss',
        cause: 'dragged under by Abyssal Kraken spawn in the final breach',
        useStr: true,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the thrashing Kraken tentacles below the airlock deck',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Losing balance on the wet grate, ${v} tumbles off ${corn} into the thrashing Kraken tentacles below, which drag ${obj} into the depths.`,
        edgeHazardCauseNoun: 'the Abyssal Kraken spawn',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Abyssal Kraken spawn',
      },
      {
        id: 'blizzard',
        title: 'Hydrothermal Vent Overpressure',
        bannerKey: 'biodome_final_thermal_boil',
        intro:
          'Deep-sea thermal vents rupture beneath the outer dome sectors, filling every corridor with scalding steam until only the cooled Central Airlock is survivable!',
        failText: 'is scalded to death by the surging hydrothermal steam wave',
        cause: 'scalded in the final hydrothermal vent rupture',
        useStr: false,
        hasEdgeHazard: false,
      },
    ],
  },

  moor: {
    id: 'moor',
    name: 'Haunted Autumn Moor',
    tagline: 'Gothic abbey ruins, witch-stone circles, sunken catacombs & nocturnal dread',
    description:
      'A gothic expanse of crumbling abbey stonework, cursed witch-stones, and echoing subterranean catacombs. Heavy fog boosts stealth (+9%), eerie night dread pressures sanity and betrayal, and INT 2+ tributes craft Warding Iron Charms.',
    locationLabels: {
      cornucopia: 'Iron Mausoleum',
      forest: 'Ruined Abbey Nave',
      field: 'Cursed Witch-Stone Circle',
      lake: 'Sunken Catacombs',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Iron Mausoleum',
      forest: 'the Ruined Abbey Nave',
      field: 'the Cursed Witch-Stone Circle',
      lake: 'the Sunken Catacombs',
    },
    locationDescriptions: {
      cornucopia: 'Wrought-iron crypt & antique weapons',
      forest: 'Shattered stained-glass arches, bell-tower rafters & briar-choked pews',
      field: 'Carved standing stones, mossy megaliths & knee-deep witch-mist',
      lake: 'Half-flooded ossuary tunnels, bone alcoves & cold spring cisterns',
    },
    locationIcons: {
      cornucopia: 'ghost',
      forest: 'castle',
      field: 'sparkles',
      lake: 'skull',
    },
    locationBannerKeys: {
      cornucopia: 'theme_moor',
      forest: 'moor_deadwood',
      field: 'moor_barrows',
      lake: 'moor_tarn',
    },
    terrain: {
      climbFeatureNoun: 'crumbling abbey stone gallery',
      climbActionVerb: 'clambers up onto a crumbling abbey stone gallery',
      perchSpotPhrase: 'hidden among the broken Gothic stone arches',
      perchInPhrase: 'along the ruined abbey rafters',
      perchUpPhrase: 'up in the ruined bell-tower arches',
      perchBelowPhrase: 'in the swirling mist below',
      perchWatchTarget: 'the shadowed abbey ledges above',
      bluntImpactProp: 'a mossy granite standing stone',
      scavengeStashSpot: 'behind a cracked stone sarcophagus',
      scavengeWeaponSpot: 'resting against a wrought-iron crypt gate',
      stealthBonus: 0.09,
      sponsorPriority: 'warmth',
      craftingNote: 'Warding Iron Charms halve nocturnal dread insanity buildup',
    },
    accentHex: '#EA580C',
    dayOverlayTint: 'rgba(124, 45, 18, 0.12)',
    nightOverlayTint: 'rgba(17, 12, 28, 0.32)',
    randomEncounterMultiplier: 1.2,
    predatorEncounterWeightMultiplier: 1.4,
    weatherMultipliers: { rain: 1.6, heatwave: 0.2, freezing: 1.6, fog: 3.0 },
    scarcity: {
      foodHuntMultiplier: 0.92,
      waterSearchMultiplier: 1.1,
      lakeWaterSource: 'the cold underground cisterns of the Sunken Catacombs',
      otherWaterSource: 'cold autumn rain pooled in stone abbey basins',
    },
    huntingGame: {
      large: { singular: 'black-antlered moor stag', plural: 'black-antlered moor stags', article: 'a', lbs: 60 },
      small: { singular: 'moorland hare', plural: 'moorland hares', article: 'a', lbs: 4 },
      bird: { singular: 'autumn pheasant', plural: 'autumn pheasants', article: 'an', lbs: 5 },
      largeVariants: [
        { singular: 'black-antlered moor stag', plural: 'black-antlered moor stags', article: 'a', lbs: 60 },
        { singular: 'wild highland ram', plural: 'wild highland rams', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'moorland hare', plural: 'moorland hares', article: 'a', lbs: 4 },
        { singular: 'hedge fox', plural: 'hedge foxes', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'autumn pheasant', plural: 'autumn pheasants', article: 'an', lbs: 5 },
        { singular: 'moor grouse', plural: 'moor grouse', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'barrow adder',
        encounterIntro: 'a pale barrow adder coiled beneath a cracked gravestone',
        deathCause: 'bitten by a venomous barrow adder',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'dire-raven flock',
        encounterVerb: 'tears at',
        deathCause: 'pecked and torn apart by a shrieking dire-raven flock',
        meatLbs: 45,
        combatScore: 4,
      },
      bear: {
        name: 'pale barrow hound mutt',
        encounterVerb: 'mauls',
        deathCause: 'torn apart in the mist by a pale barrow hound mutt',
        meatLbs: 80,
        combatScore: 6,
        specialTrait: 'pounce',
      },
      bloodMoonApex: {
        name: 'Spectral Dire-Hound',
        plural: 'Spectral Dire-Hounds',
        bloodCrazedLabel: 'crimson-eyed Spectral Dire-Hound',
        leapIntro: 'A towering, ash-pale Spectral Dire-Hound materializes from the barrow fog with a chilling howl',
        deathCause: 'torn apart by a Spectral Dire-Hound',
        fleeDeathCause: 'hunted down through the mist by a Spectral Dire-Hound',
        woundVerb: 'savages',
        meatLbs: 65,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'barrow adder',
          encounterIntro: 'a pale barrow adder coiled beneath a cracked gravestone',
          deathCause: 'bitten by a venomous barrow adder',
          ambushStyle: 'venom',
        },
        {
          name: 'crypt widow spider',
          encounterIntro: 'a fist-sized crypt widow spider dropping from rusted ironwork',
          deathCause: 'envenomed by a crypt widow spider',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'dire-raven flock',
          encounterVerb: 'tears at',
          deathCause: 'pecked and torn apart by a shrieking dire-raven flock',
          meatLbs: 45,
          combatScore: 4,
        },
        {
          name: 'bramble tusk-boar',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a bramble tusk-boar',
          meatLbs: 75,
          combatScore: 4,
        },
      ],
      bears: [
        {
          name: 'pale barrow hound mutt',
          encounterVerb: 'mauls',
          deathCause: 'torn apart in the mist by a pale barrow hound mutt',
          meatLbs: 80,
          combatScore: 6,
          specialTrait: 'pounce',
        },
      ],
    },
    hazards: {
      quicksandName: 'collapsed sunken barrow pit',
      quicksandDeathCause: 'fell into a collapsed sunken barrow pit',
      trackerJackersName: 'swarming corpse-wasps',
      jabberJaysName: 'whispering phantom bell echoes',
      poisonBerriesName: 'deadly belladonna nightshade',
      poisonShortName: 'belladonna',
      edibleForageName: 'tart autumn blackberries',
      suspiciousForageName: 'glossy black belladonna berries',
      gamemakerLabels: {
        snake: 'Barrow Adder',
        quicksand: 'Sunken Barrow Pit',
        trackerJackers: 'Corpse-Wasp Swarm',
        jabberJays: 'Phantom Bell Echoes',
        poisonBerries: 'Belladonna Nightshade',
      },
      memorialOfferings: {
        scatter: 'crimson autumn maple leaves',
        cover: 'a silent cairn of weathered moor stones',
        wreath: 'a woven wreath of heather and blackthorn',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Thorn-Bramble Surge',
          bannerKey: 'moor_brambles',
          effectKind: 'vines',
          verbDeath: 'impaled and strangled by the Thorn-Bramble Surge',
          introText:
            'Engineered blackthorn vines burst through the cracked flagstones of the Ruined Abbey Nave, lashing across every broken aisle in a razor-spined Thorn-Bramble Surge!',
          failDetail: (n) =>
            `${n} is ensnared by whipping blackthorn tendrils and bled dry amid the shattered abbey pews.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} slashes free of the grasping briars out of ${loc}, deeply lacerated along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} vaults over a collapsed cloister wall and clears ${loc} before the thorns close in.`,
          secondaryEffect: 'vine_snare',
        },
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Collapsed Bell-Tower & Spectral Flame',
          bannerKey: 'moor_ember_fire',
          effectKind: 'fire',
          verbDeath: 'crushed and incinerated during the Collapsed Bell-Tower & Spectral Flame',
          introText:
            'The ancient belfry above the Ruined Abbey Nave shears loose in a thunderous cascade of masonry and violet-orange altar fire—hurling blazing oak beams across the nave!',
          failDetail: (n) =>
            `${n} is pinned beneath collapsing bell-tower masonry as ghostly gothic flames engulf the abbey floor.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} dives through a shattered lancet window escaping ${loc}, scorched along ${p} ${part} by falling embers.`,
          escapeText: (n, loc) =>
            `${n} sprints clear of the falling belfry stonework and escapes ${loc} untouched.`,
          secondaryEffect: 'dehydration',
        },
      ],
      lake: [
        {
          id: 'acidic_fog',
          loc: 'lake',
          eventName: 'Rolling Barrow Fog',
          bannerKey: 'moor_fog',
          effectKind: 'acid_fog',
          verbDeath: 'choked and driven mad inside the Rolling Barrow Fog',
          introText:
            'A bone-chilling wall of caustic, hallucinogenic crypt-vapor vents from the sealed ossuaries of the Sunken Catacombs in a suffocating Rolling Barrow Fog!',
          failDetail: (n) =>
            `${n} loses all sense of direction in the choking gray shroud and collapses dead beside the bone niches.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} stumbles shivering out of ${loc}, suffering caustic mist burns across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} follows the faint draft of surface air up a stone stair and escapes ${loc} unharmed.`,
          secondaryEffect: 'fever_miasma',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Catacomb Ossuary Flood & Bone-Tide',
          bannerKey: 'moor_tarn_surge',
          effectKind: 'tidal',
          verbDeath: 'swept into the submerged crypt vaults by the Catacomb Ossuary Flood & Bone-Tide',
          introText:
            'Ancient cistern sluices rupture deep inside the Sunken Catacombs—unleashing a roaring, freezing subterranean surge of black water and churning relics through the tunnels!',
          failDetail: (n) =>
            `${n} is swept off their feet by the freezing subterranean swell and pinned against rusted iron bars.`,
          injuryKind: 'hypothermia',
          injuryText: (n, _p, _part, loc) =>
            `${n} hauls themselves up a mossy crypt stair fleeing ${loc}, drenched and wracked by bitter hypothermia.`,
          escapeText: (n, loc) =>
            `${n} scrambles up a stone ventilation shaft and clears ${loc} dry.`,
          secondaryEffect: 'ice_plunge',
        },
      ],
      field: [
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Phantom Bell Stampede',
          bannerKey: 'moor_bell_stampede',
          effectKind: 'swarm',
          verbDeath: 'trampled and torn apart during the Phantom Bell Stampede',
          introText:
            'A tolling iron bell shatters the silence—frenzied swarms of dire-ravens and pale barrow hounds stampede across the Cursed Witch-Stone Circle!',
          failDetail: (n) =>
            `${n} is knocked flat between carved standing stones and overwhelmed by the frenzied pack.`,
          injuryKind: 'claw_gash',
          injuryText: (n, p, part, loc) =>
            `${n} scrambles over a fallen monolith out of ${loc}, raked across ${p} ${part} by snapping claws and beaks.`,
          escapeText: (n, loc) =>
            `${n} slips beneath a hollowed megalith arch and clears ${loc} unscathed.`,
          secondaryEffect: 'ant_swarm',
        },
        {
          id: 'dust_storm',
          loc: 'field',
          eventName: 'Sinking Crypt Sinkhole Collapse',
          bannerKey: 'moor_crypt_collapse',
          effectKind: 'sinkhole',
          verbDeath: 'swallowed by crumbling burial vaults in the Sinking Crypt Sinkhole Collapse',
          introText:
            'Hollow stone chambers beneath the Cursed Witch-Stone Circle groan and cave inward—jagged sinkholes yawn open between tilting megaliths in a Sinking Crypt Sinkhole Collapse!',
          failDetail: (n) =>
            `${n} plunges through collapsing turf and flagstones into a deep, bone-strewn pit.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} catches the lip of a collapsing vault escaping ${loc}, wrenching and bruising ${p} ${part} on jagged stone.`,
          escapeText: (n, loc) =>
            `${n} leaps across solid basalt lintels and clears ${loc} unscathed.`,
          secondaryEffect: 'sinkhole_pull',
        },
      ],
    },
    finalEvents: [
      {
        id: 'mutts',
        title: 'Graveyard Mist & Shadow-Hound Siege',
        bannerKey: 'moor_final_shadow_hounds',
        intro:
          'Choking barrow mist closes in from every stone wall while packs of Spectral Dire-Hounds howl from the gloom, driving every survivor onto the steps of the Iron Mausoleum!',
        failText: 'is dragged into the swirling mist and torn apart by Spectral Dire-Hounds',
        cause: 'torn apart by Spectral Dire-Hounds in the final siege',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snarling Spectral Dire-Hounds prowling the mist below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and staggering, ${v} tumbles down the granite steps of ${corn} into the swirling mist, where Spectral Dire-Hounds tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Spectral Dire-Hounds',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Spectral Dire-Hounds',
      },
      {
        id: 'birds',
        title: 'Tolling Midnight Bell & Poltergeist Storm',
        bannerKey: 'moor_final_ravens',
        intro:
          'The great bronze bell of the abbey tolls thirteen times—unleashing a shrieking gale of hurled headstones, rusted iron spikes, and spectral gusts that funnels every survivor onto the Iron Mausoleum!',
        failText: 'is battered and impaled by the shrieking poltergeist storm of stone and iron',
        cause: 'killed in the Tolling Midnight Bell & Poltergeist Storm',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'blizzard',
        title: 'The Witch-Stone Soul-Drain Circle',
        bannerKey: 'moor_final_wraith_mist',
        intro:
          'Runes along the Cursed Witch-Stone Circle ignite in pale corpse-fire, projecting a contracting ring of freezing soul-sapping wraith energy that drives every living tribute to the wrought-iron gates of the Iron Mausoleum!',
        failText: 'collapses drained and frozen stiff inside the contracting witch-stone soul-drain ring',
        cause: 'consumed by the Witch-Stone Soul-Drain Circle',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'dome',
        title: 'Iron-Thorn Bramble Enclosure',
        bannerKey: 'moor_final_bramble_ring',
        intro:
          'Writhing walls of razor-spined iron brambles burst from the peat and coil inward toward the Iron Mausoleum, shredding any tribute who lags behind!',
        failText: 'is ensnared and torn apart by the advancing iron-thorn bramble wall',
        cause: 'shredded by the closing iron-thorn bramble wall',
        useStr: true,
        hasEdgeHazard: false,
      },
    ],
  },

  savanna: {
    id: 'savanna',
    name: 'Golden Savanna',
    tagline: 'Sunstone mesas, tallgrass ambushes, and scarce watering holes',
    description:
      'Sun-baked grasslands ringed by acacia thickets. Water is scarce outside the Dwindling Watering Hole—forcing territorial clashes—tallgrass grants +7% ambush stealth, and dry days risk sudden brushfires.',
    locationLabels: {
      cornucopia: 'Sunstone Mesa',
      forest: 'Acacia Thicket',
      field: 'Tallgrass Plains',
      lake: 'Dwindling Watering Hole',
    },
    locationNarrativeLabels: {
      cornucopia: 'the Sunstone Mesa',
      forest: 'the Acacia Thicket',
      field: 'the Tallgrass Plains',
      lake: 'the Dwindling Watering Hole',
    },
    locationDescriptions: {
      cornucopia: 'Elevated sandstone mesa & bronze caches',
      forest: 'Thorny acacia groves & shaded kopjes',
      field: 'Shoulder-high golden grass & stalkers',
      lake: 'Scarce watering hole & territorial clashes',
    },
    locationIcons: {
      cornucopia: 'sun',
      forest: 'trees',
      field: 'wheat',
      lake: 'droplets',
    },
    locationBannerKeys: {
      cornucopia: 'theme_savanna',
      forest: 'savanna_acacia',
      field: 'savanna_plains',
      lake: 'savanna_watering_hole',
    },
    terrain: {
      climbFeatureNoun: 'flat-topped acacia tree',
      climbActionVerb: 'scrambles up a thorny acacia tree',
      perchSpotPhrase: 'perched in the thorny acacia crown',
      perchInPhrase: 'in the acacia tree',
      perchUpPhrase: 'up in the thorny acacia',
      perchBelowPhrase: 'in the tall grass below',
      perchWatchTarget: 'the acacia canopy above',
      bluntImpactProp: 'a weathered granite kopje',
      scavengeStashSpot: 'hidden inside a hollow baobab trunk',
      scavengeWeaponSpot: 'half-buried beneath golden dry grass',
      stealthBonus: 0.07,
      sponsorPriority: 'water',
      craftingNote: 'Acacia Camo-Cloaks boost tallgrass ambush stealth & heat protection',
    },
    accentHex: '#EAB308',
    dayOverlayTint: 'rgba(202, 138, 4, 0.10)',
    nightOverlayTint: 'rgba(66, 32, 6, 0.22)',
    randomEncounterMultiplier: 1.15,
    predatorEncounterWeightMultiplier: 1.6,
    weatherMultipliers: { rain: 0.55, heatwave: 2.3, freezing: 0.15, fog: 0.45 },
    scarcity: {
      foodHuntMultiplier: 1.25,
      waterSearchMultiplier: 0.55,
      lakeWaterSource: 'the Dwindling Watering Hole',
      otherWaterSource: 'moisture inside a cracked baobab hollow',
    },
    huntingGame: {
      large: { singular: 'plains gazelle', plural: 'plains gazelles', article: 'a', lbs: 60 },
      small: { singular: 'savanna hare', plural: 'savanna hares', article: 'a', lbs: 4 },
      bird: { singular: 'helmeted guineafowl', plural: 'helmeted guineafowl', article: 'a', lbs: 5 },
      largeVariants: [
        { singular: 'plains gazelle', plural: 'plains gazelles', article: 'a', lbs: 60 },
        { singular: 'golden impala', plural: 'golden impalas', article: 'a', lbs: 60 },
      ],
      smallVariants: [
        { singular: 'savanna hare', plural: 'savanna hares', article: 'a', lbs: 4 },
        { singular: 'rock hyrax', plural: 'rock hyraxes', article: 'a', lbs: 4 },
      ],
      birdVariants: [
        { singular: 'helmeted guineafowl', plural: 'helmeted guineafowl', article: 'a', lbs: 5 },
        { singular: 'red-billed francolin', plural: 'red-billed francolins', article: 'a', lbs: 5 },
      ],
    },
    hostileWildlife: {
      snake: {
        name: 'black mamba',
        encounterIntro: 'a lightning-fast black mamba rearing out of the golden grass',
        deathCause: 'bitten by a deadly black mamba',
        ambushStyle: 'venom',
      },
      boar: {
        name: 'cackling hyena-mutt pack',
        encounterVerb: 'savages',
        deathCause: 'torn apart by cackling hyena-mutts',
        meatLbs: 65,
        combatScore: 4,
        specialTrait: 'pounce',
      },
      bear: {
        name: 'maned savanna lion mutt',
        encounterVerb: 'mauls',
        deathCause: 'mauled to death by a savanna lion mutt',
        meatLbs: 95,
        combatScore: 6,
        specialTrait: 'pounce',
      },
      bloodMoonApex: {
        name: 'Sun-Mane Apex Lion',
        plural: 'Sun-Mane Apex Lions',
        bloodCrazedLabel: 'roaring Sun-Mane Apex Lion',
        leapIntro: 'A colossal Sun-Mane Apex Lion explodes out of the tallgrass with an earth-shaking roar',
        deathCause: 'torn apart by a Sun-Mane Apex Lion',
        fleeDeathCause: 'run down across the plains by a Sun-Mane Apex Lion',
        woundVerb: 'mauls',
        meatLbs: 80,
        combatScore: 8,
      },
      snakes: [
        {
          name: 'black mamba',
          encounterIntro: 'a lightning-fast black mamba rearing out of the golden grass',
          deathCause: 'bitten by a deadly black mamba',
          ambushStyle: 'venom',
        },
        {
          name: 'puff adder',
          encounterIntro: 'a camouflaged puff adder coiled along a dry game trail',
          deathCause: 'bitten by a venomous puff adder',
          ambushStyle: 'venom',
        },
      ],
      boars: [
        {
          name: 'cackling hyena-mutt pack',
          encounterVerb: 'savages',
          deathCause: 'torn apart by cackling hyena-mutts',
          meatLbs: 65,
          combatScore: 4,
          specialTrait: 'pounce',
        },
        {
          name: 'tusked savanna warthog',
          encounterVerb: 'gores',
          deathCause: 'gored to death by a savanna warthog',
          meatLbs: 75,
          combatScore: 4,
        },
      ],
      bears: [
        {
          name: 'maned savanna lion mutt',
          encounterVerb: 'mauls',
          deathCause: 'mauled to death by a savanna lion mutt',
          meatLbs: 95,
          combatScore: 6,
          specialTrait: 'pounce',
        },
        {
          name: 'armored cape buffalo mutt',
          encounterVerb: 'tramples',
          deathCause: 'trampled and gored by a cape buffalo mutt',
          meatLbs: 110,
          combatScore: 6,
        },
      ],
    },
    hazards: {
      quicksandName: 'dried termite-mound sink-pit',
      quicksandDeathCause: 'plunged into a collapsed termite-mound sink-pit',
      trackerJackersName: 'africanized killer-bee swarm',
      jabberJaysName: 'mimicking savanna jackal cries',
      poisonBerriesName: 'bitter thorn-apple pods',
      poisonShortName: 'thorn-apple',
      edibleForageName: 'sweet baobab fruit',
      suspiciousForageName: 'spiky pale thorn-apple pods',
      disabledHazards: ['jabber_jays'],
      gamemakerLabels: {
        snake: 'Black Mamba',
        quicksand: 'Termite Sink-Pit',
        trackerJackers: 'Killer-Bee Swarm',
        jabberJays: 'Mimicking Jackals',
        poisonBerries: 'Thorn-Apple Pods',
      },
      memorialOfferings: {
        scatter: 'golden acacia blossoms',
        cover: 'a neat cairn of warm red sunstones',
        wreath: 'a braided crown of golden savanna grass',
      },
    },
    arenaEvents: {
      forest: [
        {
          id: 'fire_storm',
          loc: 'forest',
          eventName: 'Savanna Brushfire Wall',
          bannerKey: 'savanna_brushfire',
          effectKind: 'fire',
          verbDeath: 'consumed by the racing Savanna Brushfire Wall',
          introText:
            'Dry winds fan Gamemaker incendiary sparks across the Acacia Thicket, igniting a roaring Savanna Brushfire Wall!',
          failDetail: (n) =>
            `${n} is boxed in by towering orange flames racing through the dry acacia and incinerated.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} sprints through a gap in the burning brush out of ${loc}, suffering painful burns along ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} races ahead of the wind-whipped flames and escapes ${loc} unharmed.`,
          secondaryEffect: 'dehydration',
        },
        {
          id: 'monkey_mutts',
          loc: 'forest',
          eventName: 'Killer-Bee Monsoon Swarm',
          bannerKey: 'savanna_bee_swarm',
          effectKind: 'swarm',
          verbDeath: 'stung to death by the roaring Killer-Bee Monsoon Swarm',
          introText:
            'Dozens of massive engineered hives burst open across the Acacia Thicket, blanketing the thorny canopy in a deafening Killer-Bee Monsoon Swarm!',
          failDetail: (n) =>
            `${n} is engulfed by a buzzing golden cloud of venomous bees and collapses from anaphylactic shock.`,
          injuryKind: 'poison',
          injuryText: (n, p, part, loc) =>
            `${n} bolts out of ${loc} swatting wildly, swollen and envenomed across ${p} ${part} from dozens of stings.`,
          escapeText: (n, loc) =>
            `${n} smears red clay over their skin and slips out of ${loc} unscathed.`,
          secondaryEffect: 'scorpion_venom',
        },
      ],
      lake: [
        {
          id: 'dust_storm',
          loc: 'lake',
          eventName: 'Blistering Drought Surge',
          bannerKey: 'savanna_drought',
          effectKind: 'dust',
          verbDeath: 'succumbed to heatstroke during the Blistering Drought Surge',
          introText:
            'The sky blazes white-hot as Gamemaker thermal vents bake the Dwindling Watering Hole in a Blistering Drought Surge!',
          failDetail: (n) =>
            `${n} collapses from brutal heatstroke on the cracked mudflat and never rises.`,
          injuryKind: 'burn',
          injuryText: (n, p, part, loc) =>
            `${n} staggers off the baked mudflat out of ${loc}, blistered and severely parched across ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} retreats into a shaded granite overhang and clears ${loc} intact.`,
          secondaryEffect: 'dehydration',
        },
        {
          id: 'tidal_wave',
          loc: 'lake',
          eventName: 'Raging Dry-Season Flash Flood',
          bannerKey: 'savanna_flash_flood',
          effectKind: 'tidal',
          verbDeath: 'swept away by mud and timber in the Raging Dry-Season Flash Flood',
          introText:
            'Hidden upstream sluices blow open—a thundering wall of red silt and uprooted acacia logs roars through the Dwindling Watering Hole in a Raging Dry-Season Flash Flood!',
          failDetail: (n) =>
            `${n} is bowled over by the surging torrent of red mud and crushed against submerged boulders.`,
          injuryKind: 'str_check',
          strPassText: (n, loc) =>
            `${n} clings to a gnarled baobab root above the raging mud-tide and climbs out of ${loc}.`,
          strFailText: (n) =>
            `${n} is torn loose by the swirling red torrent and dragged under for good.`,
          strFailCause: 'drowned in the Raging Dry-Season Flash Flood',
          escapeText: (n, loc) =>
            `${n} scrambles up a red sandstone bank and escapes ${loc} completely dry.`,
          secondaryEffect: 'monsoon_wash',
        },
      ],
      field: [
        {
          id: 'tornado',
          loc: 'field',
          eventName: 'Stampeding Buffalo-Mutt Herd',
          bannerKey: 'savanna_stampede',
          effectKind: 'swarm',
          verbDeath: 'trampled flat by the Stampeding Buffalo-Mutt Herd',
          introText:
            'The earth shakes as hundreds of thunderous hooves tear across the Tallgrass Plains in a Stampeding Buffalo-Mutt Herd!',
          failDetail: (n) =>
            `${n} is swept off their feet in the blinding dust and trampled beneath armored hooves.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} dives behind a termite mound to escape ${loc}, clipped by a charging flank that fractures ${p} ${part}.`,
          escapeText: (n, loc) =>
            `${n} sprints perpendicular to the dust cloud and escapes ${loc} completely unharmed.`,
          secondaryEffect: 'avalanche_crush',
        },
        {
          id: 'acidic_fog',
          loc: 'field',
          eventName: 'Blinding Red-Dust Haboob',
          bannerKey: 'savanna_haboob',
          effectKind: 'dust',
          verbDeath: 'suffocated and buried by the Blinding Red-Dust Haboob',
          introText:
            'A towering wall of choking ochre dust rolls across the horizon at gale speed, plunging the Tallgrass Plains into suffocating twilight during a Blinding Red-Dust Haboob!',
          failDetail: (n) =>
            `${n} loses all breath in the stinging red grit and collapses buried beneath drifting dust.`,
          injuryKind: 'blunt',
          injuryText: (n, p, part, loc) =>
            `${n} staggers blind out of ${loc}, lashed by wind-driven grit and bruising ${p} ${part} on hidden kopje rock.`,
          escapeText: (n, loc) =>
            `${n} wraps cloth over their face and navigates safely out of ${loc}.`,
          secondaryEffect: 'sand_bury',
        },
      ],
    },
    finalEvents: [
      {
        id: 'dome',
        title: 'Ring of Savanna Wildfire',
        bannerKey: 'savanna_final_wildfire',
        intro:
          'A blazing ring of golden wildfire ignites all around the horizon, burning inward across the plains until only the elevated rock shelf of the Sunstone Mesa stands above the flames!',
        failText: 'is engulfed by the closing ring of savanna wildfire',
        cause: 'consumed by the final ring of savanna wildfire',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the roaring ring of wildfire encircling the mesa',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Wounded and stumbling, ${v} slips off the rocky rim of ${corn} into the roaring blaze below, which consumes ${obj}.`,
        edgeHazardCauseNoun: 'the savanna wildfire ring',
        mercyKillEnabled: false,
      },
      {
        id: 'mutts',
        title: 'Sun-Mane Apex Lion Pride',
        bannerKey: 'savanna_final_lions',
        intro:
          'A pride of roaring Sun-Mane Apex Lions stalks inward through the golden grass from all sides, driving every surviving tribute atop the Sunstone Mesa!',
        failText: 'is pounced on and torn apart by Sun-Mane Apex Lions',
        cause: 'mauled to death by Sun-Mane Apex Lions',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the prowling Sun-Mane Apex Lions below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Off balance and bleeding, ${v} tumbles off ${corn} straight into the waiting Sun-Mane Apex Lions below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Sun-Mane Apex Lions',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Sun-Mane Apex Lions',
      },
      {
        id: 'birds',
        title: 'Bone-Beak Vulture Tempest',
        bannerKey: 'savanna_final_vulture_swarm',
        intro:
          'A darkening storm of iron-feathered Bone-Beak Vultures spirals down over the tallgrass, forcing every surviving tribute up onto the Sunstone Mesa!',
        failText: 'is torn to ribbons by the descending Bone-Beak Vulture tempest',
        cause: 'mauled by the final Bone-Beak Vulture tempest',
        useStr: false,
        hasEdgeHazard: false,
      },
      {
        id: 'lizard_mutts',
        title: 'Cackling Iron-Jaw Hyena Pack',
        bannerKey: 'savanna_final_hyena_pack',
        intro:
          'Hundreds of cackling, cyber-jawed Hyena mutts sweep through the acacia thickets in a tightening ring, herding every remaining tribute onto the Sunstone Mesa!',
        failText: 'is run down and torn apart by the cackling Iron-Jaw Hyena pack',
        cause: 'mauled by the final Iron-Jaw Hyena pack',
        useStr: false,
        hasEdgeHazard: true,
        edgeHazardNoun: 'the snapping Iron-Jaw Hyena pack below',
        edgeHazardSlipTail: (v, obj, corn) =>
          `Staggering back on loose sandstone, ${v} slips off ${corn} into the waiting Iron-Jaw Hyena pack below, who tear ${obj} apart.`,
        edgeHazardCauseNoun: 'the Iron-Jaw Hyena pack',
        mercyKillEnabled: true,
        mercyKillHazardLabel: 'the Iron-Jaw Hyena pack',
      },
    ],
  },
};
