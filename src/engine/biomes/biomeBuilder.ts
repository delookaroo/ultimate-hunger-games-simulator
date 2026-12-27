import type {
  ArenaThemeId,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  LocationId,
} from '../types';
import type {
  ArenaThemeDef,
  BiomeAreaEventDef,
  BiomeFighterWildlifeDef,
  BiomeFinalEventDef,
  BiomeGameSpecies,
  BiomeLocationIconId,
  BiomeSnakeDef,
  BiomeUniqueMechanics,
} from '../arenaThemes';
import type { SiteThemeDefinition, SiteThemePalette } from '../siteThemes';

export type MegaBackdropKind =
  | 'winter_village'
  | 'fairground_midway'
  | 'chateau_hedges'
  | 'emerald_cliffs'
  | 'candy_hills'
  | 'neon_megacity'
  | 'machine_ruins'
  | 'orbital_hull'
  | 'sky_armada'
  | 'jurassic_caldera'
  | 'mirror_citadel'
  | 'gothic_castle'
  | 'warzone_front'
  | 'camelot_keep'
  | 'mars_canyon'
  | 'egypt_pyramids'
  | 'china_peaks'
  | 'japan_pagoda'
  | 'zombie_highway'
  | 'greek_acropolis'
  | 'norse_fjords'
  | 'atlantis_spires'
  | 'arabian_palace'
  | 'elven_canopy'
  | 'meso_pyramid'
  | 'lovecraft_harbor'
  | 'wild_west_mesa'
  | 'victorian_street'
  | 'arctic_outpost'
  | 'infernal_chasm'
  | 'alien_biomes'
  | 'pirate_bay'
  | 'renaissance_canal'
  | 'art_deco_skyline'
  | 'modern_overgrown'
  | 'ice_age_glacier'
  | 'giant_mushrooms'
  | 'wizard_castle'
  | 'cyber_grid'
  | 'mad_max_dunes'
  | 'candyland_castle';

export type MegaSceneMotif =
  | 'hub_citadel'
  | 'forest_grove'
  | 'field_expanse'
  | 'water_basin'
  | 'fire_blaze'
  | 'storm_lightning'
  | 'ice_blizzard'
  | 'flood_wave'
  | 'swarm_creatures'
  | 'toxic_gas'
  | 'collapse_quake'
  | 'laser_drones'
  | 'gravity_warp'
  | 'artillery_barrage'
  | 'blood_hunt'
  | 'closing_dome'
  | 'apex_pack'
  | 'sky_flock'
  | 'abyssal_surge'
  | 'magic_vortex'
  | 'stampede_rush'
  | 'crystal_shatter';

export interface MegaBannerSceneSpec {
  key: string;
  label: string;
  category: 'location' | 'event' | 'final';
  motif: MegaSceneMotif;
  skyTop: string;
  skyMid: string;
  skyBot: string;
  accent: string;
  accent2: string;
  ground: string;
  seed: number;
}

export interface MegaBiomeBannerConfig {
  biomeId: ArenaThemeId;
  biomeName: string;
  backdrop: MegaBackdropKind;
  scenes: Record<string, MegaBannerSceneSpec>;
}

export type CompactEventId =
  | Exclude<GamemakerForcedEvent, 'feast'>
  | 'fire'
  | 'mutts'
  | 'acid_fog'
  | 'tidal'
  | 'swarm'
  | 'blizzard'
  | 'collapse'
  | 'drones'
  | 'vines'
  | 'spores'
  | 'aurora'
  | 'sinkhole'
  | 'avalanche'
  | 'glass_storm'
  | 'arc_storm'
  | 'lightning';

function normalizeEventId(id: CompactEventId): Exclude<GamemakerForcedEvent, 'feast'> {
  switch (id) {
    case 'fire_storm':
    case 'fire':
      return 'fire_storm';
    case 'monkey_mutts':
    case 'mutts':
    case 'swarm':
    case 'drones':
      return 'monkey_mutts';
    case 'acidic_fog':
    case 'acid_fog':
    case 'spores':
      return 'acidic_fog';
    case 'tidal_wave':
    case 'tidal':
    case 'sinkhole':
      return 'tidal_wave';
    case 'dust_storm':
    case 'blizzard':
    case 'avalanche':
    case 'collapse':
    case 'vines':
      return 'dust_storm';
    case 'tornado':
      return 'tornado';
    case 'glass_lightning':
    case 'arc_storm':
    case 'aurora':
    case 'lightning':
      return 'glass_lightning';
    case 'cryo_geyser':
      return 'cryo_geyser';
    case 'glass_downdraft':
    case 'glass_storm':
      return 'glass_downdraft';
    default:
      return 'fire_storm';
  }
}

export type CompactLocationIconId =
  | BiomeLocationIconId
  | 'castle'
  | 'flame'
  | 'gift'
  | 'hexagon'
  | 'home'
  | 'skull'
  | 'wind'
  | 'zap';

function normalizeLocationIcon(icon: CompactLocationIconId): BiomeLocationIconId {
  switch (icon) {
    case 'castle':
    case 'hexagon':
    case 'skull':
      return 'building';
    case 'flame':
    case 'zap':
      return 'sun';
    case 'gift':
    case 'home':
      return 'cornucopia';
    case 'wind':
      return 'wheat';
    default:
      return icon;
  }
}

export type CompactInjuryKind = BiomeAreaEventDef['injuryKind'] | 'frostbite';

function normalizeInjuryKind(kind: CompactInjuryKind): BiomeAreaEventDef['injuryKind'] {
  return kind === 'frostbite' ? 'hypothermia' : kind;
}

export interface CompactEventSpec {
  id: CompactEventId;
  loc: 'forest' | 'lake' | 'field';
  slug: string;
  eventName: string;
  effectKind: BiomeAreaEventDef['effectKind'];
  motif: MegaSceneMotif;
  verbDeath: string;
  failPhrase: string;
  introText: string;
  injuryKind: CompactInjuryKind;
  escapePhrase: string;
  secondaryEffect?: BiomeAreaEventDef['secondaryEffect'];
  strCheck?: {
    passPhrase: string;
    failPhrase: string;
    cause: string;
  };
  palette?: [string, string, string, string];
}

export interface CompactFinalSpec {
  id: GamemakerForcedFinalEvent;
  slug: string;
  title: string;
  motif: MegaSceneMotif;
  intro: string;
  failText: string;
  cause: string;
  useStr: boolean;
  edgeHazard?: {
    noun: string;
    causeNoun: string;
    slipVerb: string;
    mercyKill?: boolean;
  };
  palette?: [string, string, string, string];
}

export type CompactSnakeSpec =
  | BiomeSnakeDef
  | { name: string; plural?: string; venomName?: string; ambushStyle?: BiomeSnakeDef['ambushStyle'] };

export type CompactFighterSpec =
  | BiomeFighterWildlifeDef
  | {
      name: string;
      plural?: string;
      combatScore?: number;
      meatLbs: number;
      attackVerb?: string;
      specialTrait?: BiomeFighterWildlifeDef['specialTrait'];
    };

export type CompactBloodMoonApexSpec =
  | ArenaThemeDef['hostileWildlife']['bloodMoonApex']
  | {
      singular: string;
      plural: string;
      baseCombatScore?: number;
      combatScore?: number;
      attackVerb?: string;
      meatLbs?: number;
    };

export type CompactHazardsSpec =
  | ArenaThemeDef['hazards']
  | {
      insectName: string;
      insectSingular?: string;
      insectVenomLabel?: string;
      quicksandName: string;
      poisonPlantName: string;
      mimicBirdName: string;
      disabledHazards?: ArenaThemeDef['hazards']['disabledHazards'];
    };

export type CompactUniqueMechanicsSpec =
  | BiomeUniqueMechanics
  | {
      craftingItemName: string;
      craftingPerk?: string;
      craftingLogDesc?: string;
      twistTitle: string;
      twistSummary: string;
      environmentalTwistOdds?: number;
      environmentalTwistKind?: string;
      environmentalTwistText?: string;
    };

export type CompactScarcitySpec =
  | ArenaThemeDef['scarcity']
  | {
      foodFindMult?: number;
      waterFindMult?: number;
      forageFindMult?: number;
      woodFindMult?: number;
      dehydrationRateMult?: number;
    };

export type CompactTerrainSpec = Partial<ArenaThemeDef['terrain']> & {
  climbFeatureNoun: string;
  climbActionVerb: string;
  bluntImpactProp: string;
  scavengeStashSpot: string;
  scavengeWeaponSpot: string;
  craftingNote: string;
};

export interface MegaBiomeSpec {
  id: ArenaThemeId;
  name: string;
  tagline: string;
  description: string;
  backdrop: MegaBackdropKind;
  accentHex: string;
  accent2Hex: string;
  skyPalette: [string, string, string];
  groundHex: string;
  dayOverlayTint: string;
  nightOverlayTint: string;
  locations: {
    cornucopia: { label: string; narrative: string; desc: string; icon: CompactLocationIconId; slug: string };
    forest: { label: string; narrative: string; desc: string; icon: CompactLocationIconId; slug: string };
    field: { label: string; narrative: string; desc: string; icon: CompactLocationIconId; slug: string };
    lake: { label: string; narrative: string; desc: string; icon: CompactLocationIconId; slug: string };
  };
  terrain: CompactTerrainSpec;
  randomEncounterMultiplier: number;
  predatorEncounterWeightMultiplier: number;
  weatherMultipliers: ArenaThemeDef['weatherMultipliers'] & { thunderstorm?: number };
  scarcity: CompactScarcitySpec;
  huntingGame: {
    large: [string, string, string];
    small: [string, string, string];
    bird: [string, string, string];
    extraLarge?: [string, string, string];
  };
  wildlife: {
    snake: CompactSnakeSpec;
    boar: CompactFighterSpec;
    bear: CompactFighterSpec;
    extraBoar?: CompactFighterSpec;
    extraBoars?: CompactFighterSpec[];
    extraBears?: CompactFighterSpec[];
    bloodMoonApex: CompactBloodMoonApexSpec;
  };
  hazards: CompactHazardsSpec;
  uniqueMechanics: CompactUniqueMechanicsSpec;
  events: CompactEventSpec[];
  finalEvents: [CompactFinalSpec, CompactFinalSpec, CompactFinalSpec, CompactFinalSpec];
  weaponOverrides: Partial<Record<string, string | string[]>>;
  armorOverrides: Partial<Record<string, string>>;
  siteTheme: {
    subtitle: string;
    displayFont?: string;
    sansFont?: string;
    monoFont?: string;
    googleFontsQuery?: string;
    palette: SiteThemePalette;
  };
}

export interface BuiltMegaBiome {
  themeDef: ArenaThemeDef;
  weaponOverrides: Partial<Record<string, string | string[]>>;
  armorOverrides: Partial<Record<string, string>>;
  siteTheme: SiteThemeDefinition;
  bannerConfig: MegaBiomeBannerConfig;
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 997;
}

function makeSpecies(triple: [string, string, string], lbs: 60 | 4 | 5): BiomeGameSpecies {
  return { singular: triple[0], plural: triple[1], article: triple[2], lbs };
}

function normalizeSnake(raw: CompactSnakeSpec): BiomeSnakeDef {
  if ('encounterIntro' in raw) return raw;
  const venom = raw.venomName ?? 'deadly venom';
  return {
    name: raw.name,
    encounterIntro: `A lurking ${raw.name} lunges from cover, injecting ${venom}`,
    deathCause: `${raw.name} (${venom})`,
    ambushStyle: raw.ambushStyle ?? 'venom',
  };
}

function normalizeFighter(raw: CompactFighterSpec): BiomeFighterWildlifeDef {
  if ('encounterVerb' in raw) return raw;
  const verb = raw.attackVerb ?? 'attacks';
  return {
    name: raw.name,
    encounterVerb: `${verb} viciously`,
    deathCause: `a ${raw.name}`,
    meatLbs: raw.meatLbs,
    combatScore: raw.combatScore,
    specialTrait: raw.specialTrait,
  };
}

function normalizeBloodMoonApex(
  raw: CompactBloodMoonApexSpec
): ArenaThemeDef['hostileWildlife']['bloodMoonApex'] {
  if ('bloodCrazedLabel' in raw) return raw;
  const verb = raw.attackVerb ?? 'mauls';
  return {
    name: raw.singular,
    plural: raw.plural,
    bloodCrazedLabel: `blood-crazed ${raw.singular}`,
    leapIntro: `A blood-crazed ${raw.singular} bursts from the crimson gloom`,
    deathCause: `a blood-crazed ${raw.singular}`,
    fleeDeathCause: `a pursuing ${raw.singular}`,
    woundVerb: verb,
    meatLbs: raw.meatLbs ?? 24,
    combatScore: raw.combatScore ?? raw.baseCombatScore ?? 12,
  };
}

function normalizeHazards(raw: CompactHazardsSpec): ArenaThemeDef['hazards'] {
  if ('trackerJackersName' in raw) return raw;
  const shortPoison = raw.poisonPlantName.split(/\s+/).slice(-1)[0] ?? 'poison';
  return {
    quicksandName: raw.quicksandName,
    quicksandDeathCause: raw.quicksandName,
    trackerJackersName: raw.insectName,
    jabberJaysName: raw.mimicBirdName,
    poisonBerriesName: raw.poisonPlantName,
    poisonShortName: shortPoison,
    edibleForageName: 'wild edible provisions',
    suspiciousForageName: raw.poisonPlantName,
    gamemakerLabels: {
      quicksand: raw.quicksandName,
      trackerJackers: raw.insectName,
      jabberJays: raw.mimicBirdName,
      poisonBerries: raw.poisonPlantName,
    },
    memorialOfferings: {
      scatter: 'a handful of local petals and dust',
      cover: 'a woven shroud of arena foliage',
      wreath: 'a solemn wreath of salvaged stems',
    },
    ...(raw.disabledHazards ? { disabledHazards: raw.disabledHazards } : {}),
  };
}

function normalizeUniqueMechanics(raw: CompactUniqueMechanicsSpec): BiomeUniqueMechanics {
  if ('craftable' in raw) return raw;
  const perk = raw.craftingPerk ?? 'combat_edge';
  const bonusType: BiomeUniqueMechanics['craftable']['bonusType'] =
    perk === 'stealth_cloak' ||
    perk === 'weather_shield' ||
    perk === 'antidote_kit' ||
    perk === 'hazard_ward' ||
    perk === 'combat_edge'
      ? perk
      : perk === 'predator_repel'
      ? 'hazard_ward'
      : 'combat_edge';
  const desc = raw.craftingLogDesc ?? 'surviving the arena’s deadliest hazards';
  const twistKind = raw.environmentalTwistKind;
  const passiveId: NonNullable<BiomeUniqueMechanics['passiveTwist']>['id'] | undefined =
    twistKind === 'freezing_chill' ||
    twistKind === 'heat_drain' ||
    twistKind === 'electric_armor_shock' ||
    twistKind === 'toxic_infection' ||
    twistKind === 'low_gravity_leap' ||
    twistKind === 'sanctity_madness' ||
    twistKind === 'high_lethality_firearms' ||
    twistKind === 'arcane_surge' ||
    twistKind === 'undead_dread' ||
    twistKind === 'bounty_sponsors' ||
    twistKind === 'sugar_rush' ||
    twistKind === 'clockwork_pulse' ||
    twistKind === 'salt_dehydration'
      ? twistKind
      : 'arcane_surge';

  const craftArt =
    /^(hour|honest|honor|honour|heir)/i.test(raw.craftingItemName.trim()) ||
    (/^[aeiou]/i.test(raw.craftingItemName.trim()) &&
      !/^(uni|use|util|euro|one|once|uran)/i.test(raw.craftingItemName.trim()))
      ? 'an'
      : 'a';

  return {
    craftable: {
      itemName: raw.craftingItemName,
      bonusType,
      bonusSummary: desc,
      craftLog: (tributeName, poss) =>
        `${tributeName} crafts ${craftArt} ${raw.craftingItemName} from ${poss} salvage, ${desc}.`,
    },
    passiveTwist: {
      id: passiveId,
      label: raw.twistTitle,
    },
    guideSummary: {
      crafting: `${raw.craftingItemName} — ${desc}`,
      weatherAndTwists: raw.twistSummary,
      specialNotes: raw.environmentalTwistText ?? raw.twistSummary,
    },
  };
}

function normalizeScarcity(
  raw: CompactScarcitySpec,
  lakeNarrative: string
): ArenaThemeDef['scarcity'] {
  if ('foodHuntMultiplier' in raw) return raw;
  return {
    foodHuntMultiplier: raw.foodFindMult ?? 1,
    waterSearchMultiplier: raw.waterFindMult ?? 1,
    lakeWaterSource: lakeNarrative,
    otherWaterSource: 'a hidden trickle of fresh water',
  };
}

function normalizeTerrain(raw: CompactTerrainSpec): ArenaThemeDef['terrain'] {
  return {
    climbFeatureNoun: raw.climbFeatureNoun,
    climbActionVerb: raw.climbActionVerb,
    perchSpotPhrase: raw.perchSpotPhrase ?? `perched atop ${raw.climbFeatureNoun}`,
    perchInPhrase: raw.perchInPhrase ?? `on the ${raw.climbFeatureNoun}`,
    perchUpPhrase: raw.perchUpPhrase ?? `up on the ${raw.climbFeatureNoun}`,
    perchBelowPhrase: raw.perchBelowPhrase ?? `below the ${raw.climbFeatureNoun}`,
    perchWatchTarget: raw.perchWatchTarget ?? `the ${raw.climbFeatureNoun}`,
    bluntImpactProp: raw.bluntImpactProp,
    scavengeStashSpot: raw.scavengeStashSpot,
    scavengeWeaponSpot: raw.scavengeWeaponSpot,
    stealthBonus: raw.stealthBonus ?? 0,
    sponsorPriority: raw.sponsorPriority ?? 'balanced',
    craftingNote: raw.craftingNote,
  };
}

export function buildMegaBiome(spec: MegaBiomeSpec): BuiltMegaBiome {
  const locKeys: Record<LocationId, string> = {
    cornucopia: `mb_${spec.id}_${spec.locations.cornucopia.slug}`,
    forest: `mb_${spec.id}_${spec.locations.forest.slug}`,
    field: `mb_${spec.id}_${spec.locations.field.slug}`,
    lake: `mb_${spec.id}_${spec.locations.lake.slug}`,
  };

  const scenes: Record<string, MegaBannerSceneSpec> = {
    [locKeys.cornucopia]: {
      key: locKeys.cornucopia,
      label: spec.locations.cornucopia.label,
      category: 'location',
      motif: 'hub_citadel',
      skyTop: spec.skyPalette[0],
      skyMid: spec.skyPalette[1],
      skyBot: spec.skyPalette[2],
      accent: spec.accentHex,
      accent2: spec.accent2Hex,
      ground: spec.groundHex,
      seed: hashSeed(locKeys.cornucopia),
    },
    [locKeys.forest]: {
      key: locKeys.forest,
      label: spec.locations.forest.label,
      category: 'location',
      motif: 'forest_grove',
      skyTop: spec.skyPalette[0],
      skyMid: spec.skyPalette[1],
      skyBot: spec.skyPalette[2],
      accent: spec.accent2Hex,
      accent2: spec.accentHex,
      ground: spec.groundHex,
      seed: hashSeed(locKeys.forest),
    },
    [locKeys.field]: {
      key: locKeys.field,
      label: spec.locations.field.label,
      category: 'location',
      motif: 'field_expanse',
      skyTop: spec.skyPalette[0],
      skyMid: spec.skyPalette[1],
      skyBot: spec.skyPalette[2],
      accent: spec.accentHex,
      accent2: spec.accent2Hex,
      ground: spec.groundHex,
      seed: hashSeed(locKeys.field),
    },
    [locKeys.lake]: {
      key: locKeys.lake,
      label: spec.locations.lake.label,
      category: 'location',
      motif: 'water_basin',
      skyTop: spec.skyPalette[0],
      skyMid: spec.skyPalette[1],
      skyBot: spec.skyPalette[2],
      accent: spec.accent2Hex,
      accent2: spec.accentHex,
      ground: spec.groundHex,
      seed: hashSeed(locKeys.lake),
    },
  };

  const arenaEvents: Record<'forest' | 'lake' | 'field', BiomeAreaEventDef[]> = {
    forest: [],
    field: [],
    lake: [],
  };

  for (const ev of spec.events) {
    const bannerKey = `mb_${spec.id}_ev_${ev.slug}`;
    const pal = ev.palette;
    scenes[bannerKey] = {
      key: bannerKey,
      label: ev.eventName,
      category: 'event',
      motif: ev.motif,
      skyTop: pal ? pal[0] : spec.skyPalette[0],
      skyMid: pal ? pal[1] : spec.skyPalette[1],
      skyBot: pal ? pal[2] : spec.skyPalette[2],
      accent: pal ? pal[3] : spec.accentHex,
      accent2: spec.accent2Hex,
      ground: spec.groundHex,
      seed: hashSeed(bannerKey),
    };

    const def: BiomeAreaEventDef = {
      id: normalizeEventId(ev.id),
      loc: ev.loc,
      eventName: ev.eventName,
      bannerKey,
      effectKind: ev.effectKind,
      verbDeath: ev.verbDeath,
      failDetail: (v, poss) => `${v} ${ev.failPhrase.replace(/\{poss\}/g, poss)}`,
      introText: ev.introText,
      injuryKind: normalizeInjuryKind(ev.injuryKind),
      escapeText: (v, locLabel) => `${v} ${ev.escapePhrase.replace(/\{loc\}/g, locLabel)}`,
      secondaryEffect: ev.secondaryEffect,
      ...(ev.strCheck
        ? {
            strPassText: (v: string, locLabel: string) =>
              `${v} ${ev.strCheck!.passPhrase.replace(/\{loc\}/g, locLabel)}`,
            strFailText: (v: string, poss: string) =>
              `${v} ${ev.strCheck!.failPhrase.replace(/\{poss\}/g, poss)}`,
            strFailCause: ev.strCheck.cause,
          }
        : {}),
    };
    arenaEvents[ev.loc].push(def);
  }

  const finalEvents: BiomeFinalEventDef[] = spec.finalEvents.map((fe) => {
    const bannerKey = `mb_${spec.id}_fin_${fe.slug}`;
    const pal = fe.palette;
    scenes[bannerKey] = {
      key: bannerKey,
      label: fe.title,
      category: 'final',
      motif: fe.motif,
      skyTop: pal ? pal[0] : '#12080E',
      skyMid: pal ? pal[1] : spec.skyPalette[1],
      skyBot: pal ? pal[2] : spec.skyPalette[0],
      accent: pal ? pal[3] : spec.accentHex,
      accent2: spec.accent2Hex,
      ground: spec.groundHex,
      seed: hashSeed(bannerKey),
    };
    const eh = fe.edgeHazard;
    return {
      id: fe.id,
      title: fe.title,
      bannerKey,
      intro: fe.intro,
      failText: fe.failText,
      cause: fe.cause,
      useStr: fe.useStr,
      ...(eh
        ? {
            hasEdgeHazard: true,
            edgeHazardNoun: eh.noun,
            edgeHazardSlipTail: (v: string, obj: string, corn: string) =>
              `Wounded and off balance, ${v} slips off ${corn} straight into ${eh.noun}, where ${eh.slipVerb.replace(/\{obj\}/g, obj)}.`,
            edgeHazardCauseNoun: eh.causeNoun,
            mercyKillEnabled: eh.mercyKill ?? false,
            mercyKillHazardLabel: eh.mercyKill ? eh.causeNoun : undefined,
          }
        : { hasEdgeHazard: false }),
    };
  });

  const normalizedBoar = normalizeFighter(spec.wildlife.boar);
  const normalizedExtraBoar = spec.wildlife.extraBoar
    ? normalizeFighter(spec.wildlife.extraBoar)
    : undefined;

  const themeDef: ArenaThemeDef = {
    id: spec.id,
    name: spec.name,
    tagline: spec.tagline,
    description: spec.description,
    locationLabels: {
      cornucopia: spec.locations.cornucopia.label,
      forest: spec.locations.forest.label,
      field: spec.locations.field.label,
      lake: spec.locations.lake.label,
    },
    locationNarrativeLabels: {
      cornucopia: spec.locations.cornucopia.narrative,
      forest: spec.locations.forest.narrative,
      field: spec.locations.field.narrative,
      lake: spec.locations.lake.narrative,
    },
    locationDescriptions: {
      cornucopia: spec.locations.cornucopia.desc,
      forest: spec.locations.forest.desc,
      field: spec.locations.field.desc,
      lake: spec.locations.lake.desc,
    },
    locationIcons: {
      cornucopia: normalizeLocationIcon(spec.locations.cornucopia.icon),
      forest: normalizeLocationIcon(spec.locations.forest.icon),
      field: normalizeLocationIcon(spec.locations.field.icon),
      lake: normalizeLocationIcon(spec.locations.lake.icon),
    },
    locationBannerKeys: locKeys,
    terrain: normalizeTerrain(spec.terrain),
    accentHex: spec.accentHex,
    dayOverlayTint: spec.dayOverlayTint,
    nightOverlayTint: spec.nightOverlayTint,
    randomEncounterMultiplier: spec.randomEncounterMultiplier,
    predatorEncounterWeightMultiplier: spec.predatorEncounterWeightMultiplier,
    weatherMultipliers: {
      rain: spec.weatherMultipliers.rain,
      heatwave: spec.weatherMultipliers.heatwave,
      freezing: spec.weatherMultipliers.freezing,
      fog: spec.weatherMultipliers.fog,
    },
    scarcity: normalizeScarcity(spec.scarcity, spec.locations.lake.narrative),
    huntingGame: {
      large: makeSpecies(spec.huntingGame.large, 60),
      small: makeSpecies(spec.huntingGame.small, 4),
      bird: makeSpecies(spec.huntingGame.bird, 5),
      ...(spec.huntingGame.extraLarge
        ? { largeVariants: [makeSpecies(spec.huntingGame.large, 60), makeSpecies(spec.huntingGame.extraLarge, 60)] }
        : {}),
    },
    hostileWildlife: {
      snake: normalizeSnake(spec.wildlife.snake),
      boar: normalizedBoar,
      bear: normalizeFighter(spec.wildlife.bear),
      bloodMoonApex: normalizeBloodMoonApex(spec.wildlife.bloodMoonApex),
      ...(normalizedExtraBoar || (spec.wildlife.extraBoars && spec.wildlife.extraBoars.length > 0)
        ? {
            boars: [
              normalizedBoar,
              ...(normalizedExtraBoar ? [normalizedExtraBoar] : []),
              ...(spec.wildlife.extraBoars ?? []).map(normalizeFighter),
            ],
          }
        : {}),
      ...(spec.wildlife.extraBears && spec.wildlife.extraBears.length > 0
        ? {
            bears: [
              normalizeFighter(spec.wildlife.bear),
              ...spec.wildlife.extraBears.map(normalizeFighter),
            ],
          }
        : {}),
    },
    hazards: normalizeHazards(spec.hazards),
    arenaEvents,
    finalEvents,
    uniqueMechanics: normalizeUniqueMechanics(spec.uniqueMechanics),
  };

  const siteTheme: SiteThemeDefinition = {
    id: `arena_${spec.id}`,
    name: spec.name,
    subtitle: spec.siteTheme.subtitle,
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: spec.id,
    displayFont: spec.siteTheme.displayFont ?? "'Cinzel', Georgia, serif",
    sansFont: spec.siteTheme.sansFont ?? "'Inter', system-ui, sans-serif",
    monoFont: spec.siteTheme.monoFont ?? "'JetBrains Mono', monospace",
    googleFontsQuery: spec.siteTheme.googleFontsQuery,
    palette: spec.siteTheme.palette,
  };

  return {
    themeDef,
    weaponOverrides: spec.weaponOverrides,
    armorOverrides: spec.armorOverrides,
    siteTheme,
    bannerConfig: {
      biomeId: spec.id,
      biomeName: spec.name,
      backdrop: spec.backdrop,
      scenes,
    },
  };
}

/** Helper to construct a dark palette with readable contrast from 4 key colors */
export function makeDarkPalette(
  bg: string,
  surface: string,
  accent: string,
  accentSoft: string,
  border?: string,
  accentFg = '#090B10'
): SiteThemePalette {
  return {
    bg,
    surface,
    surfaceAlt: bg,
    surfaceElevated: border ?? surface,
    border: border ?? '#2B3445',
    accent,
    accentHover: accentSoft,
    accentFg,
    accentSoftText: accentSoft,
    textStrong: '#F8FAFC',
    text: '#E6ECF2',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    textDim: '#64748B',
  };
}

export function makeLightPalette(
  bg: string,
  surface: string,
  accent: string,
  accentSoft: string,
  border: string,
  accentFg = '#FFFFFF'
): SiteThemePalette {
  return {
    bg,
    surface,
    surfaceAlt: bg,
    surfaceElevated: '#F1F5F9',
    border,
    accent,
    accentHover: accentSoft,
    accentFg,
    accentSoftText: accent,
    textStrong: '#0F172A',
    text: '#1E293B',
    textSecondary: '#334155',
    textMuted: '#475569',
    textDim: '#64748B',
    isLight: true,
  };
}
