import React, { useState } from 'react';
import homeTributeStagingImg from '../assets/images/home_tribute_staging_1796577873557.jpg';
import victorSingleCapitolImg from '../assets/images/victor_one_capitol_1797710432685.jpg';
import victorDuoCapitolImg from '../assets/images/victor_two_capitol_1797710432199.jpg';
import resultNoVictorImg from '../assets/images/result_no_victor_arena_1797710432850.jpg';
import trainingHallImg from '../assets/images/special_training_hall_1797710460185.jpg';
import fallenMemorialImg from '../assets/images/special_fallen_memorial_1797710462391.jpg';
// Godzilla Custom Results Epilogue Banners
import gzResDestoroyahImg from '../assets/images/godzilla_res_destoroyah_1797710483370.jpg';
import gzResSpacegodzillaImg from '../assets/images/godzilla_res_spacegodzilla_1797710483654.jpg';
import gzResOxygenImg from '../assets/images/godzilla_res_oxygen_1797710483778.jpg';
import gzResOceanImg from '../assets/images/godzilla_res_ocean_1797710486368.jpg';
// Classic Temperate Arena banners
import cornucopiaHeroImg from '../assets/images/arena_cornucopia_hero_1796532381087.jpg';
import cornucopiaNightImg from '../assets/images/cornucopia_night_1796578091358.jpg';
import forestImg from '../assets/images/arena_forest_region_1796532380241.jpg';
import forestNightImg from '../assets/images/forest_night_1796578091823.jpg';
import fieldImg from '../assets/images/arena_field_region_1796532380924.jpg';
import fieldNightImg from '../assets/images/field_night_1796578092195.jpg';
import lakeImg from '../assets/images/arena_lake_region_1796532381320.jpg';
import lakeNightImg from '../assets/images/lake_night_1796578093319.jpg';
import fireStormImg from '../assets/images/event_fire_storm_1796577874821.jpg';
import monkeyMuttsImg from '../assets/images/event_monkey_mutts_1796908424566.jpg';
import acidicFogUniqueImg from '../assets/images/event_acidic_fog_unique_1797710435408.jpg';
import tidalWaveImg from '../assets/images/event_tidal_wave_1796908422668.jpg';
import dustStormUniqueImg from '../assets/images/event_dust_storm_unique_1797710434155.jpg';
import tornadoImg from '../assets/images/event_tornado_1796908422658.jpg';
import muttsUnleashedImg from '../assets/images/final_mutts_unleashed_1796577875629.jpg';
import lizardMuttsImg from '../assets/images/final_lizard_mutts_1796908424188.jpg';
import classicDomeImg from '../assets/images/final_classic_dome_1797710456827.jpg';
import classicFloodImg from '../assets/images/final_classic_flood_1797710460197.jpg';
import classicBirdsImg from '../assets/images/final_classic_birds_1797710459273.jpg';
import classicBlizzardImg from '../assets/images/final_classic_blizzard_1797710459814.jpg';
// Desert biome banners (all unique!)
import desertArenaImg from '../assets/images/theme_desert_arena_1797306362159.jpg';
import desertCanyonImg from '../assets/images/desert_canyon_biome_1797347414667.jpg';
import desertDunesImg from '../assets/images/desert_dunes_biome_1797347417013.jpg';
import desertOasisImg from '../assets/images/desert_oasis_biome_1797312338323.jpg';
import desertSandstormImg from '../assets/images/desert_sandstorm_event_1797312340527.jpg';
import desertScorpionsImg from '../assets/images/desert_scorpions_event_1797323050426.jpg';
import desertGeyserImg from '../assets/images/desert_geyser_event_1797323051236.jpg';
import desertSolarFlareImg from '../assets/images/desert_solar_flare_event_1797347418772.jpg';
import desertSinkholeImg from '../assets/images/desert_sinkhole_event_1797347416926.jpg';
import desertMirageUniqueImg from '../assets/images/event_desert_mirage_oasis_1797710436974.jpg';
import desertGlassLightningImg from '../assets/images/desert_glass_lightning_1797413726504.jpg';
import desertSandwormsImg from '../assets/images/desert_sandworms_1797413728648.jpg';
import desertCanyonCollapseUniqueImg from '../assets/images/event_desert_canyon_collapse_1797710436942.jpg';
// Tundra biome banners (all unique!)
import tundraArenaImg from '../assets/images/theme_tundra_arena_1797306361496.jpg';
import tundraTaigaImg from '../assets/images/tundra_taiga_biome_1797347417575.jpg';
import tundraGlacierImg from '../assets/images/tundra_glacier_biome_1797347419663.jpg';
import tundraAvalancheImg from '../assets/images/tundra_avalanche_event_1797312342020.jpg';
import tundraCryoImg from '../assets/images/tundra_cryo_event_1797323051276.jpg';
import tundraIceCrackImg from '../assets/images/tundra_ice_crack_event_1797323053600.jpg';
import tundraBlizzardImg from '../assets/images/tundra_blizzard_event_1797347422260.jpg';
import tundraCrevasseImg from '../assets/images/tundra_crevasse_event_1797347419482.jpg';
import tundraAuroraBlackoutImg from '../assets/images/tundra_aurora_blackout_1797413730645.jpg';
import tundraCryoGeyserUniqueImg from '../assets/images/event_tundra_cryo_geyser_1797710456766.jpg';
import tundraFrostStalkersUniqueImg from '../assets/images/event_tundra_frost_stalkers_1797710435718.jpg';
// Jungle biome banners (all unique!)
import jungleArenaImg from '../assets/images/theme_jungle_arena_1797306362264.jpg';
import jungleCanopyImg from '../assets/images/jungle_canopy_biome_1797312341348.jpg';
import jungleMarshImg from '../assets/images/jungle_marsh_biome_1797347444038.jpg';
import jungleRiverImg from '../assets/images/jungle_river_biome_1797347442977.jpg';
import jungleMonsoonImg from '../assets/images/jungle_monsoon_event_1797312341888.jpg';
import jungleSporesImg from '../assets/images/jungle_spores_event_1797323053152.jpg';
import jungleVinesImg from '../assets/images/jungle_vines_event_1797347443315.jpg';
import jungleWildfireImg from '../assets/images/jungle_wildfire_event_1797347446154.jpg';
import junglePiranhaFloodImg from '../assets/images/jungle_piranha_flood_1797413727825.jpg';
import jungleArmyAntsUniqueImg from '../assets/images/event_jungle_army_ants_1797710456971.jpg';
import jungleApexPanthersUniqueImg from '../assets/images/event_jungle_apex_panthers_1797710458527.jpg';
// Ruins biome banners (all unique!)
import ruinsArenaImg from '../assets/images/theme_ruins_arena_1797306364266.jpg';
import ruinsTowersImg from '../assets/images/ruins_towers_biome_1797347444259.jpg';
import ruinsReservoirImg from '../assets/images/ruins_reservoir_biome_1797347445406.jpg';
import ruinsCollapseImg from '../assets/images/ruins_collapse_event_1797312341695.jpg';
import ruinsChlorineImg from '../assets/images/ruins_chlorine_event_1797323054578.jpg';
import ruinsArcStormImg from '../assets/images/ruins_arc_storm_event_1797347444297.jpg';
import ruinsDemolitionImg from '../assets/images/ruins_demolition_event_1797347446359.jpg';
import ruinsPeacekeeperDronesImg from '../assets/images/ruins_peacekeeper_drones_1797413730023.jpg';
import ruinsGlassDowndraftImg from '../assets/images/ruins_glass_downdraft_1797413729829.jpg';
import ruinsSteelHoundsUniqueImg from '../assets/images/event_ruins_steel_hounds_1797710459120.jpg';
// Special weather
import bloodMoonImg from '../assets/images/weather_blood_moon_1797306364412.jpg';

import { getArenaTheme } from '../engine/arenaThemes';
import { BannerStyle, useBannerStyle } from '../engine/bannerStyle';
import { ArenaThemeId, PageWeatherState, SimulationPage } from '../engine/types';
import { WeatherOverlay } from './WeatherOverlay';
import {
  EXTRA_BIOME_BANNER_KEYS,
  ExtraBiomeBannerKey,
  ExtraBiomeBannerVisual,
  isExtraBiomeBannerKey,
} from './ExtraBiomeBanners';
import { MEGA_BIOME_BANNER_KEYS } from '../engine/biomes';
import {
  MegaBiomeBannerVisual,
  isMegaBiomeBannerKey,
} from './banners/MegaBiomeBanners';
import {
  SpecialAndClassicVectorBanner,
  hasSpecialOrClassicVector,
} from './banners/SpecialAndClassicVectorBanners';
import { REALISTIC_BIOME_BANNER_MAP } from './banners/realisticBiomeBannerRegistry';
import {
  THEME_RESULT_BANNER_KEYS,
  ThemeResultBannerKey,
  ThemeResultVectorBanner,
  isThemeResultBannerKey,
} from './banners/themeResultVectorBanners';
import { HolodeckProgramBanner } from './banners/HolodeckBanners';
import { ALL_HOLODECK_BANNER_KEYS, isHolodeckBannerKey } from '../engine/holodeckPrograms';

interface PhaseBannerVisualProps {
  page: SimulationPage;
  expanded?: boolean;
}

type BannerKind =
  | 'home_staging'
  | 'victor_one'
  | 'victor_two'
  | 'victor_none'
  | 'godzilla_res_destoroyah'
  | 'godzilla_res_spacegodzilla'
  | 'godzilla_res_oxygen'
  | 'godzilla_res_ocean'
  | 'blackest_night_rising'
  | 'black_lantern_victory'
  | 'arctic_res_thing_victory'
  | 'arctic_res_no_victor'
  | 'arctic_res_one_victor'
  | 'arctic_res_two_victors'
  | 'matrix_res_smith_victory'
  | 'matrix_res_the_one_victory'
  | 'matrix_res_one_victor'
  | 'matrix_res_two_victors'
  | 'matrix_res_no_victor'
  | 'dune_res_lisan_al_gaib'
  | 'dune_res_one_victor'
  | 'dune_res_two_victors'
  | 'dune_res_no_victor'
  | ThemeResultBannerKey
  | 'cornucopia_day'
  | 'cornucopia_night'
  | 'forest_day'
  | 'forest_night'
  | 'field_day'
  | 'field_night'
  | 'lake_day'
  | 'lake_night'
  | 'fire_storm'
  | 'monkey_mutts'
  | 'acidic_fog'
  | 'tidal_wave'
  | 'dust_storm'
  | 'tornado'
  | 'mutts'
  | 'lizard_mutts'
  | 'dome'
  | 'flood'
  | 'birds'
  | 'blizzard'
  | 'fallen'
  | 'blood_moon'
  | 'training'
  | 'theme_desert'
  | 'desert_canyon'
  | 'desert_dunes'
  | 'desert_oasis'
  | 'desert_sandstorm'
  | 'desert_geyser'
  | 'desert_scorpions'
  | 'desert_solar_flare'
  | 'desert_sinkhole'
  | 'desert_mirage_oasis'
  | 'desert_glass_lightning'
  | 'desert_sandworms'
  | 'desert_canyon_collapse'
  | 'theme_tundra'
  | 'tundra_taiga'
  | 'tundra_glacier'
  | 'tundra_avalanche'
  | 'tundra_cryo_mist'
  | 'tundra_ice_crack'
  | 'tundra_blizzard'
  | 'tundra_crevasse'
  | 'tundra_aurora_blackout'
  | 'tundra_cryo_geyser'
  | 'tundra_frost_stalkers'
  | 'theme_jungle'
  | 'jungle_canopy'
  | 'jungle_marsh'
  | 'jungle_river'
  | 'jungle_monsoon'
  | 'jungle_spores'
  | 'jungle_vines'
  | 'jungle_wildfire'
  | 'jungle_piranha_flood'
  | 'jungle_army_ants'
  | 'jungle_apex_panthers'
  | 'theme_ruins'
  | 'ruins_towers'
  | 'ruins_reservoir'
  | 'ruins_collapse'
  | 'ruins_chlorine'
  | 'ruins_arc_storm'
  | 'ruins_demolition'
  | 'ruins_peacekeeper_drones'
  | 'ruins_glass_downdraft'
  | 'ruins_steel_hounds'
  | ExtraBiomeBannerKey
  | (string & {});

const DIRECT_BANNER_KEYS: ReadonlySet<string> = new Set<string>([
  'home_staging',
  'victor_one',
  'victor_two',
  'victor_none',
  'godzilla_res_destoroyah',
  'godzilla_res_spacegodzilla',
  'godzilla_res_oxygen',
  'godzilla_res_ocean',
  'blackest_night_rising',
  'black_lantern_victory',
  'arctic_res_thing_victory',
  'arctic_res_no_victor',
  'arctic_res_one_victor',
  'arctic_res_two_victors',
  'matrix_res_smith_victory',
  'matrix_res_the_one_victory',
  'matrix_res_one_victor',
  'matrix_res_two_victors',
  'matrix_res_no_victor',
  'dune_res_lisan_al_gaib',
  'dune_res_one_victor',
  'dune_res_two_victors',
  'dune_res_no_victor',
  ...THEME_RESULT_BANNER_KEYS,
  'fire_storm',
  'monkey_mutts',
  'acidic_fog',
  'tidal_wave',
  'dust_storm',
  'tornado',
  'mutts',
  'lizard_mutts',
  'dome',
  'flood',
  'birds',
  'blizzard',
  'theme_desert',
  'desert_canyon',
  'desert_dunes',
  'desert_oasis',
  'desert_sandstorm',
  'desert_geyser',
  'desert_scorpions',
  'desert_solar_flare',
  'desert_sinkhole',
  'desert_mirage_oasis',
  'desert_glass_lightning',
  'desert_sandworms',
  'desert_canyon_collapse',
  'theme_tundra',
  'tundra_taiga',
  'tundra_glacier',
  'tundra_avalanche',
  'tundra_cryo_mist',
  'tundra_ice_crack',
  'tundra_blizzard',
  'tundra_crevasse',
  'tundra_aurora_blackout',
  'tundra_cryo_geyser',
  'tundra_frost_stalkers',
  'theme_jungle',
  'jungle_canopy',
  'jungle_marsh',
  'jungle_river',
  'jungle_monsoon',
  'jungle_spores',
  'jungle_vines',
  'jungle_wildfire',
  'jungle_piranha_flood',
  'jungle_army_ants',
  'jungle_apex_panthers',
  'theme_ruins',
  'ruins_towers',
  'ruins_reservoir',
  'ruins_collapse',
  'ruins_chlorine',
  'ruins_arc_storm',
  'ruins_demolition',
  'ruins_peacekeeper_drones',
  'ruins_glass_downdraft',
  'ruins_steel_hounds',
  ...EXTRA_BIOME_BANNER_KEYS,
  ...MEGA_BIOME_BANNER_KEYS,
  ...ALL_HOLODECK_BANNER_KEYS,
]);

function resolveBannerKind(page: SimulationPage): BannerKind {
  if (page.kind === 'training') return 'training';
  if (page.activeWeather?.isBloodMoon && page.kind === 'night') return 'blood_moon';
  if (page.kind === 'fallen') return 'fallen';
  if (page.customBannerKey && isHolodeckBannerKey(page.customBannerKey)) {
    return page.customBannerKey as BannerKind;
  }
  if (
    page.bannerOverrideKey &&
    (DIRECT_BANNER_KEYS.has(page.bannerOverrideKey) || isMegaBiomeBannerKey(page.bannerOverrideKey))
  ) {
    return page.bannerOverrideKey as BannerKind;
  }

  const theme = getArenaTheme(page.arenaThemeId);
  const eventKey = (page.activeWeather?.hazardEventId ?? '').toLowerCase();
  if (isHolodeckBannerKey(eventKey)) {
    return eventKey as BannerKind;
  }
  const titleLower = page.title.toLowerCase();

  // Direct Godzilla Kaiju event banner resolution (arrivals, clashes, rampage)
  if (eventKey.startsWith('mb_godzilla_tokyo_') || eventKey.startsWith('godzilla_tokyo_')) {
    return eventKey as BannerKind;
  }
  if (eventKey === 'blackest_night_rising' || titleLower.includes('the blackest night rising')) {
    return 'blackest_night_rising';
  }
  if (eventKey === 'black_lantern_victory') {
    return 'black_lantern_victory';
  }
  if (
    eventKey === 'arctic_res_thing_victory' ||
    eventKey === 'arctic_res_no_victor' ||
    eventKey === 'arctic_res_one_victor' ||
    eventKey === 'arctic_res_two_victors' ||
    eventKey === 'matrix_res_smith_victory' ||
    eventKey === 'matrix_res_the_one_victory' ||
    eventKey === 'matrix_res_one_victor' ||
    eventKey === 'matrix_res_two_victors' ||
    eventKey === 'matrix_res_no_victor' ||
    eventKey === 'dune_res_lisan_al_gaib' ||
    eventKey === 'dune_res_one_victor' ||
    eventKey === 'dune_res_two_victors' ||
    eventKey === 'dune_res_no_victor' ||
    (eventKey && isThemeResultBannerKey(eventKey))
  ) {
    return eventKey as BannerKind;
  }

  if (page.kind === 'event' || page.kind === 'final_event') {
    if (titleLower.includes('restock') || titleLower.includes('the feast')) {
      const cornKey = theme.locationBannerKeys.cornucopia;
      if (DIRECT_BANNER_KEYS.has(cornKey)) return cornKey as BannerKind;
      return 'cornucopia_day';
    }

    const allEvents = [
      ...theme.arenaEvents.forest,
      ...theme.arenaEvents.lake,
      ...theme.arenaEvents.field,
    ];
    const matchedArea = allEvents.find(
      (ev) =>
        ev.id.toLowerCase() === eventKey ||
        ev.bannerKey.toLowerCase() === eventKey ||
        titleLower.includes(ev.eventName.toLowerCase())
    );
    if (matchedArea && (DIRECT_BANNER_KEYS.has(matchedArea.bannerKey) || isMegaBiomeBannerKey(matchedArea.bannerKey))) {
      return matchedArea.bannerKey as BannerKind;
    }

    const matchedFinal = theme.finalEvents.find(
      (fe) =>
        fe.id.toLowerCase() === eventKey ||
        fe.bannerKey.toLowerCase() === eventKey ||
        titleLower.includes(fe.title.toLowerCase())
    );
    if (matchedFinal && (DIRECT_BANNER_KEYS.has(matchedFinal.bannerKey) || isMegaBiomeBannerKey(matchedFinal.bannerKey))) {
      return matchedFinal.bannerKey as BannerKind;
    }

    if (DIRECT_BANNER_KEYS.has(eventKey) || isMegaBiomeBannerKey(eventKey)) return eventKey as BannerKind;
    if (eventKey.includes('glass_lightning') || titleLower.includes('glass-lightning') || titleLower.includes('obsidian glass')) return 'desert_glass_lightning';
    if (eventKey.includes('sandworm') || titleLower.includes('sandworm')) return 'desert_sandworms';
    if (eventKey.includes('mirage') || titleLower.includes('mirage oasis')) return 'desert_mirage_oasis';
    if (eventKey.includes('canyon_collapse') || titleLower.includes('canyon rim')) return 'desert_canyon_collapse';
    if (eventKey.includes('solar') || titleLower.includes('solar')) return 'desert_solar_flare';
    if (eventKey.includes('sinkhole') || titleLower.includes('sinkhole') || titleLower.includes('quicksand')) return 'desert_sinkhole';
    if (eventKey.includes('sandstorm') || titleLower.includes('sandstorm') || titleLower.includes('haboob')) return 'desert_sandstorm';
    if (eventKey.includes('cryo_geyser') || titleLower.includes('cryo-geyser')) return 'tundra_cryo_geyser';
    if (eventKey.includes('geyser') || titleLower.includes('geyser')) return 'desert_geyser';
    if (eventKey.includes('scorpion') || titleLower.includes('scorpion')) return 'desert_scorpions';
    if (eventKey.includes('aurora') || titleLower.includes('aurora')) return 'tundra_aurora_blackout';
    if (eventKey.includes('frost_stalker') || titleLower.includes('frost-stalker')) return 'tundra_frost_stalkers';
    if (eventKey.includes('crevasse') || titleLower.includes('crevasse') || titleLower.includes('chasm')) return 'tundra_crevasse';
    if (eventKey.includes('avalanche') || titleLower.includes('avalanche')) return 'tundra_avalanche';
    if (eventKey.includes('cryo') || titleLower.includes('cryo')) return 'tundra_cryo_mist';
    if (eventKey.includes('ice_shelf') || eventKey.includes('ice_crack') || titleLower.includes('ice shelf') || titleLower.includes('iceberg')) return 'tundra_ice_crack';
    if ((eventKey.includes('blizzard') || titleLower.includes('blizzard') || titleLower.includes('whiteout') || titleLower.includes('polar vortex')) && theme.id === 'tundra') {
      return 'tundra_blizzard';
    }
    if (eventKey.includes('piranha') || titleLower.includes('piranha') || titleLower.includes('blood-tide')) return 'jungle_piranha_flood';
    if (eventKey.includes('army_ant') || titleLower.includes('army ant')) return 'jungle_army_ants';
    if (eventKey.includes('apex_panther') || titleLower.includes('apex stalker')) return 'jungle_apex_panthers';
    if (eventKey.includes('vine') || titleLower.includes('vine') || titleLower.includes('strangler')) return 'jungle_vines';
    if (eventKey.includes('wildfire') || titleLower.includes('canopy fire') || titleLower.includes('wildfire')) return 'jungle_wildfire';
    if (eventKey.includes('monsoon') || titleLower.includes('monsoon')) return 'jungle_monsoon';
    if (eventKey.includes('spore') || titleLower.includes('spore') || titleLower.includes('miasma')) return 'jungle_spores';
    if (eventKey.includes('peacekeeper') || eventKey.includes('drone') || titleLower.includes('peacekeeper') || titleLower.includes('drone')) return 'ruins_peacekeeper_drones';
    if (eventKey.includes('glass_downdraft') || titleLower.includes('glass downdraft')) return 'ruins_glass_downdraft';
    if (eventKey.includes('steel_hound') || titleLower.includes('steel-jaw')) return 'ruins_steel_hounds';
    if (eventKey.includes('arc') || eventKey.includes('emp') || titleLower.includes('arc storm') || titleLower.includes('power grid')) return 'ruins_arc_storm';
    if (eventKey.includes('demolition') || titleLower.includes('demolition') || titleLower.includes('detonation')) return 'ruins_demolition';
    if (eventKey.includes('collapse') || titleLower.includes('collapse') || titleLower.includes('rubble')) return 'ruins_collapse';
    if (eventKey.includes('chlorine') || titleLower.includes('chlorine') || titleLower.includes('chemical') || titleLower.includes('smog')) return 'ruins_chlorine';

    if (eventKey.includes('lizard') || titleLower.includes('lizard')) return 'lizard_mutts';
    if (eventKey.includes('mutt') || titleLower.includes('mutt')) return page.kind === 'final_event' ? 'mutts' : 'monkey_mutts';
    if (eventKey.includes('fire') || titleLower.includes('fire')) return 'fire_storm';
    if (eventKey.includes('acid') || titleLower.includes('acid')) return 'acidic_fog';
    if (eventKey.includes('tidal') || titleLower.includes('tidal')) return 'tidal_wave';
    if (eventKey.includes('dust') || titleLower.includes('dust')) return 'dust_storm';
    if (eventKey.includes('tornado') || titleLower.includes('tornado')) return 'tornado';
    if (eventKey.includes('dome') || titleLower.includes('dome')) return 'dome';
    if (eventKey.includes('flood') || titleLower.includes('flood')) return 'flood';
    if (eventKey.includes('bird') || titleLower.includes('bird')) return 'birds';
    if (eventKey.includes('blizzard') || titleLower.includes('blizzard')) return 'blizzard';
  }

  const loc =
    page.kind === 'bloodbath'
      ? 'cornucopia'
      : page.bannerLocation ?? (page.kind === 'night' ? 'lake' : 'forest');

  if (theme.id !== 'classic') {
    const locKey = theme.locationBannerKeys[loc];
    if (DIRECT_BANNER_KEYS.has(locKey) || isMegaBiomeBannerKey(locKey)) {
      return locKey as BannerKind;
    }
  }

  if (page.kind === 'bloodbath') return 'cornucopia_day';
  if (page.kind === 'day') {
    if (loc === 'cornucopia') return 'cornucopia_day';
    if (loc === 'field') return 'field_day';
    if (loc === 'lake') return 'lake_day';
    return 'forest_day';
  }
  if (page.kind === 'night') {
    if (loc === 'cornucopia') return 'cornucopia_night';
    if (loc === 'forest') return 'forest_night';
    if (loc === 'field') return 'field_night';
    return 'lake_night';
  }

  return 'cornucopia_day';
}

const PhotoBanner: React.FC<{ src: string; alt: string; posClass?: string }> = ({
  src,
  alt,
  posClass = 'object-center',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (failedSrc === src) {
    return <div className="w-full h-full bg-gradient-to-br from-[#1B2430] to-[#0F1419]" />;
  }
  return (
    <img
      key={src}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`w-full h-full object-cover ${posClass}`}
    />
  );
};

function renderBannerGraphic(
  kind: string,
  isNight: boolean,
  alt: string,
  bannerStyle: BannerStyle
): React.ReactNode {
  // Dynamic Star Trek Deck 11 Holodeck projections & Holodeck Arena Events
  if (isHolodeckBannerKey(kind)) {
    return <HolodeckProgramBanner bannerKey={kind} isNight={isNight} />;
  }

  // Vector mode: render bespoke flat-geometric vector art for Special, Classic, Original 4, and Godzilla Result banners
  if (bannerStyle === 'vector' && hasSpecialOrClassicVector(kind)) {
    return <SpecialAndClassicVectorBanner bannerKey={kind} isNight={isNight} />;
  }

  const withNightVeil = (src: string, veilClass = 'bg-[#0B1220]/52') => (
    <div className="relative w-full h-full">
      <PhotoBanner src={src} alt={alt} />
      {isNight && <div className={`absolute inset-0 ${veilClass}`} />}
    </div>
  );

  // Realistic mode: prefer registered photorealistic biome/result banners before legacy inline SVG fallbacks
  if (bannerStyle === 'realistic') {
    const realisticEntry = REALISTIC_BIOME_BANNER_MAP[kind];
    if (realisticEntry) {
      return realisticEntry.nightVeilClass
        ? withNightVeil(realisticEntry.src, realisticEntry.nightVeilClass)
        : <PhotoBanner src={realisticEntry.src} alt={alt} />;
    }
  }

  switch (kind) {
    // Special & Result Banners
    case 'home_staging':
      return <PhotoBanner src={homeTributeStagingImg} alt={alt} />;
    case 'victor_one':
      return <PhotoBanner src={victorSingleCapitolImg} alt={alt} />;
    case 'victor_two':
      return <PhotoBanner src={victorDuoCapitolImg} alt={alt} />;
    case 'victor_none':
      return <PhotoBanner src={resultNoVictorImg} alt={alt} />;
    case 'godzilla_res_destoroyah':
      return <PhotoBanner src={gzResDestoroyahImg} alt={alt} />;
    case 'godzilla_res_spacegodzilla':
      return <PhotoBanner src={gzResSpacegodzillaImg} alt={alt} />;
    case 'godzilla_res_oxygen':
      return <PhotoBanner src={gzResOxygenImg} alt={alt} />;
    case 'godzilla_res_ocean':
      return <PhotoBanner src={gzResOceanImg} alt={alt} />;
    case 'blood_moon':
      return <PhotoBanner src={bloodMoonImg} alt={alt} />;
    case 'training':
      return <PhotoBanner src={trainingHallImg} alt={alt} />;
    case 'fallen':
      return <PhotoBanner src={fallenMemorialImg} alt={alt} />;
    // Desert biome locations & events (100% unique)
    case 'theme_desert':
      return withNightVeil(desertArenaImg, 'bg-[#0B1220]/55');
    case 'desert_canyon':
      return withNightVeil(desertCanyonImg, 'bg-[#0B1220]/55');
    case 'desert_dunes':
      return withNightVeil(desertDunesImg, 'bg-[#0B1220]/55');
    case 'desert_oasis':
      return withNightVeil(desertOasisImg, 'bg-[#0B1220]/52');
    case 'desert_sandstorm':
      return <PhotoBanner src={desertSandstormImg} alt={alt} />;
    case 'desert_geyser':
      return <PhotoBanner src={desertGeyserImg} alt={alt} />;
    case 'desert_scorpions':
      return <PhotoBanner src={desertScorpionsImg} alt={alt} />;
    case 'desert_solar_flare':
      return <PhotoBanner src={desertSolarFlareImg} alt={alt} />;
    case 'desert_sinkhole':
      return <PhotoBanner src={desertSinkholeImg} alt={alt} />;
    case 'desert_mirage_oasis':
      return <PhotoBanner src={desertMirageUniqueImg} alt={alt} />;
    case 'desert_glass_lightning':
      return <PhotoBanner src={desertGlassLightningImg} alt={alt} />;
    case 'desert_sandworms':
      return <PhotoBanner src={desertSandwormsImg} alt={alt} />;
    case 'desert_canyon_collapse':
      return <PhotoBanner src={desertCanyonCollapseUniqueImg} alt={alt} />;
    // Tundra biome locations & events (100% unique)
    case 'theme_tundra':
      return withNightVeil(tundraArenaImg, 'bg-[#071324]/50');
    case 'tundra_taiga':
      return withNightVeil(tundraTaigaImg, 'bg-[#071324]/50');
    case 'tundra_glacier':
      return withNightVeil(tundraGlacierImg, 'bg-[#071324]/48');
    case 'tundra_ice_crack':
      return withNightVeil(tundraIceCrackImg, 'bg-[#071324]/45');
    case 'tundra_avalanche':
      return <PhotoBanner src={tundraAvalancheImg} alt={alt} />;
    case 'tundra_cryo_mist':
      return <PhotoBanner src={tundraCryoImg} alt={alt} />;
    case 'tundra_blizzard':
      return <PhotoBanner src={tundraBlizzardImg} alt={alt} />;
    case 'tundra_crevasse':
      return <PhotoBanner src={tundraCrevasseImg} alt={alt} />;
    case 'tundra_aurora_blackout':
      return <PhotoBanner src={tundraAuroraBlackoutImg} alt={alt} />;
    case 'tundra_cryo_geyser':
      return <PhotoBanner src={tundraCryoGeyserUniqueImg} alt={alt} />;
    case 'tundra_frost_stalkers':
      return <PhotoBanner src={tundraFrostStalkersUniqueImg} alt={alt} />;
    // Jungle biome locations & events (100% unique)
    case 'theme_jungle':
      return withNightVeil(jungleArenaImg, 'bg-[#071512]/55');
    case 'jungle_canopy':
      return withNightVeil(jungleCanopyImg, 'bg-[#071512]/55');
    case 'jungle_marsh':
      return withNightVeil(jungleMarshImg, 'bg-[#071512]/55');
    case 'jungle_river':
      return withNightVeil(jungleRiverImg, 'bg-[#071512]/55');
    case 'jungle_monsoon':
      return <PhotoBanner src={jungleMonsoonImg} alt={alt} />;
    case 'jungle_spores':
      return <PhotoBanner src={jungleSporesImg} alt={alt} />;
    case 'jungle_vines':
      return <PhotoBanner src={jungleVinesImg} alt={alt} />;
    case 'jungle_wildfire':
      return <PhotoBanner src={jungleWildfireImg} alt={alt} />;
    case 'jungle_piranha_flood':
      return <PhotoBanner src={junglePiranhaFloodImg} alt={alt} />;
    case 'jungle_army_ants':
      return <PhotoBanner src={jungleArmyAntsUniqueImg} alt={alt} />;
    case 'jungle_apex_panthers':
      return <PhotoBanner src={jungleApexPanthersUniqueImg} alt={alt} />;
    // Ruins biome locations & events (100% unique)
    case 'theme_ruins':
      return withNightVeil(ruinsArenaImg, 'bg-[#0C1118]/55');
    case 'ruins_towers':
      return withNightVeil(ruinsTowersImg, 'bg-[#0C1118]/55');
    case 'ruins_reservoir':
      return withNightVeil(ruinsReservoirImg, 'bg-[#0C1118]/55');
    case 'ruins_collapse':
      return withNightVeil(ruinsCollapseImg, 'bg-[#0C1118]/48');
    case 'ruins_chlorine':
      return <PhotoBanner src={ruinsChlorineImg} alt={alt} />;
    case 'ruins_arc_storm':
      return <PhotoBanner src={ruinsArcStormImg} alt={alt} />;
    case 'ruins_demolition':
      return <PhotoBanner src={ruinsDemolitionImg} alt={alt} />;
    case 'ruins_peacekeeper_drones':
      return <PhotoBanner src={ruinsPeacekeeperDronesImg} alt={alt} />;
    case 'ruins_glass_downdraft':
      return <PhotoBanner src={ruinsGlassDowndraftImg} alt={alt} />;
    case 'ruins_steel_hounds':
      return <PhotoBanner src={ruinsSteelHoundsUniqueImg} alt={alt} />;
    // Classic Temperate Arena (100% unique)
    case 'cornucopia_day':
      return <PhotoBanner src={cornucopiaHeroImg} alt={alt} />;
    case 'cornucopia_night':
      return <PhotoBanner src={cornucopiaNightImg} alt={alt} />;
    case 'forest_day':
      return <PhotoBanner src={forestImg} alt={alt} />;
    case 'forest_night':
      return <PhotoBanner src={forestNightImg} alt={alt} />;
    case 'field_day':
      return <PhotoBanner src={fieldImg} alt={alt} />;
    case 'field_night':
      return <PhotoBanner src={fieldNightImg} alt={alt} />;
    case 'lake_day':
      return <PhotoBanner src={lakeImg} alt={alt} />;
    case 'lake_night':
      return <PhotoBanner src={lakeNightImg} alt={alt} />;
    case 'fire_storm':
      return <PhotoBanner src={fireStormImg} alt={alt} />;
    case 'monkey_mutts':
      return <PhotoBanner src={monkeyMuttsImg} alt={alt} />;
    case 'tidal_wave':
      return <PhotoBanner src={tidalWaveImg} alt={alt} />;
    case 'tornado':
      return <PhotoBanner src={tornadoImg} alt={alt} />;
    case 'mutts':
      return <PhotoBanner src={muttsUnleashedImg} alt={alt} />;
    case 'lizard_mutts':
      return <PhotoBanner src={lizardMuttsImg} alt={alt} />;
    case 'acidic_fog':
      return <PhotoBanner src={acidicFogUniqueImg} alt={alt} />;
    case 'dust_storm':
      return <PhotoBanner src={dustStormUniqueImg} alt={alt} />;
    case 'dome':
      return <PhotoBanner src={classicDomeImg} alt={alt} />;
    case 'flood':
      return <PhotoBanner src={classicFloodImg} alt={alt} />;
    case 'birds':
      return <PhotoBanner src={classicBirdsImg} alt={alt} />;
    case 'blizzard':
      return <PhotoBanner src={classicBlizzardImg} alt={alt} />;
    case 'blackest_night_rising':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <radialGradient id="bnSky" cx="50%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="38%" stopColor="#090D16" />
              <stop offset="100%" stopColor="#020308" />
            </radialGradient>
            <radialGradient id="bnEclipse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="72%" stopColor="#05070D" />
              <stop offset="88%" stopColor="#94A3B8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bnPlaza" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020409" />
            </linearGradient>
            <filter id="bnGlow">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="1200" height="420" fill="url(#bnSky)" />
          {/* Fractured obsidian sky rift & eclipsed Oan moon */}
          <circle cx="600" cy="145" r="118" fill="url(#bnEclipse)" />
          <circle cx="600" cy="145" r="88" fill="#03050A" stroke="#CBD5E1" strokeWidth="2.5" opacity="0.9" />
          {/* Black Lantern Corps emblem blazing inside the eclipse */}
          <g transform="translate(600,145)" filter="url(#bnGlow)">
            <polygon points="-46,-30 46,-30 0,52" fill="none" stroke="#E2E8F0" strokeWidth="5.5" />
            <line x1="-54" y1="-44" x2="54" y2="-44" stroke="#E2E8F0" strokeWidth="5.5" />
            <line x1="-30" y1="-44" x2="-30" y2="-62" stroke="#E2E8F0" strokeWidth="4.5" />
            <line x1="-10" y1="-44" x2="-10" y2="-66" stroke="#E2E8F0" strokeWidth="4.5" />
            <line x1="10" y1="-44" x2="10" y2="-66" stroke="#E2E8F0" strokeWidth="4.5" />
            <line x1="30" y1="-44" x2="30" y2="-62" stroke="#E2E8F0" strokeWidth="4.5" />
            <circle cx="0" cy="54" r="7" fill="#E2E8F0" />
          </g>
          {/* Spectrum Coalition beams converging from all 7 hues toward the Central Battery */}
          <g opacity="0.65" filter="url(#bnGlow)">
            <line x1="40" y1="395" x2="545" y2="235" stroke="#22C55E" strokeWidth="4" />
            <line x1="130" y1="410" x2="560" y2="245" stroke="#38BDF8" strokeWidth="3.5" />
            <line x1="250" y1="415" x2="575" y2="255" stroke="#FACC15" strokeWidth="3" />
            <line x1="1160" y1="395" x2="655" y2="235" stroke="#EF4444" strokeWidth="4" />
            <line x1="1070" y1="410" x2="640" y2="245" stroke="#A855F7" strokeWidth="3.5" />
            <line x1="950" y1="415" x2="625" y2="255" stroke="#F97316" strokeWidth="3" />
          </g>
          {/* Oa Citadel spires & fractured Central Power Battery */}
          <polygon points="0,420 0,295 140,260 220,310 380,275 495,315 600,295 705,315 820,275 980,310 1060,260 1200,295 1200,420" fill="url(#bnPlaza)" />
          {/* Nekron silhouette & obsidian Death Scythe at Cornucopia */}
          <g transform="translate(600,290)">
            <path d="M-38,110 L-22,22 L0,-26 L22,22 L38,110 Z" fill="#05070D" stroke="#64748B" strokeWidth="2" />
            <path d="M-16,-14 L0,-34 L16,-14 L10,8 L-10,8 Z" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="-5" cy="-14" r="2.2" fill="#E2E8F0" />
            <circle cx="5" cy="-14" r="2.2" fill="#E2E8F0" />
            {/* Scythe shaft and crescent blade */}
            <line x1="34" y1="105" x2="62" y2="-56" stroke="#94A3B8" strokeWidth="4" />
            <path d="M60,-54 C96,-72 130,-48 136,-10 C112,-34 84,-40 58,-34 Z" fill="#CBD5E1" opacity="0.92" />
          </g>
          {/* Swarming Black Power Rings ascending from outer sectors */}
          {[
            { x: 185, y: 170 }, { x: 270, y: 225 }, { x: 355, y: 140 },
            { x: 845, y: 145 }, { x: 930, y: 220 }, { x: 1020, y: 165 },
          ].map((pt, idx) => (
            <g key={idx} transform={`translate(${pt.x},${pt.y})`} opacity="0.88">
              <circle r="11" fill="#020409" stroke="#E2E8F0" strokeWidth="2.4" />
              <line x1="0" y1="14" x2="0" y2="56" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />
            </g>
          ))}
        </svg>
      );
    case 'black_lantern_victory':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <radialGradient id="blvVoid" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#070910" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <radialGradient id="blvHalo" cx="50%" cy="46%" r="36%">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#475569" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <filter id="blvGlow">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="1200" height="420" fill="url(#blvVoid)" />
          <rect width="1200" height="420" fill="url(#blvHalo)" />
          {/* Extinguished shards of the Oan Central Power Battery */}
          <g fill="#0A0E17" stroke="#334155" strokeWidth="1.5" opacity="0.9">
            <polygon points="120,420 190,260 250,420" />
            <polygon points="950,420 1015,250 1085,420" />
            <polygon points="340,420 390,315 445,420" />
            <polygon points="755,420 810,315 860,420" />
          </g>
          {/* Monumental Black Lantern Corps Emblem dominating the silent sky */}
          <g transform="translate(600,190)" filter="url(#blvGlow)">
            <circle r="118" fill="#03050A" fillOpacity="0.86" stroke="#CBD5E1" strokeWidth="4" />
            <circle r="102" fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="6 6" />
            <polygon points="-58,-28 58,-28 0,72" fill="none" stroke="#F8FAFC" strokeWidth="7" />
            <line x1="-68" y1="-44" x2="68" y2="-44" stroke="#F8FAFC" strokeWidth="7" />
            <line x1="-42" y1="-44" x2="-42" y2="-70" stroke="#F8FAFC" strokeWidth="6" />
            <line x1="-14" y1="-44" x2="-14" y2="-76" stroke="#F8FAFC" strokeWidth="6" />
            <line x1="14" y1="-44" x2="14" y2="-76" stroke="#F8FAFC" strokeWidth="6" />
            <line x1="42" y1="-44" x2="42" y2="-70" stroke="#F8FAFC" strokeWidth="6" />
            <circle cx="0" cy="76" r="9" fill="#F8FAFC" />
          </g>
          {/* Crossed obsidian scythes flanking the fallen plaza */}
          <g stroke="#94A3B8" strokeWidth="3.5" fill="none" opacity="0.72">
            <path d="M355,355 L465,125 C430,105 388,118 372,154" />
            <path d="M845,355 L735,125 C770,105 812,118 828,154" />
          </g>
          {/* Drifting ash & dead spectrum sparks */}
          {[140, 260, 410, 520, 680, 790, 940, 1060].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={80 + ((i * 53) % 240)}
              r={2 + (i % 3)}
              fill="#CBD5E1"
              opacity={0.35 + (i % 4) * 0.12}
            />
          ))}
        </svg>
      );
    case 'arctic_res_thing_victory':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="atvSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#07040F" />
              <stop offset="55%" stopColor="#1B0A2A" />
              <stop offset="100%" stopColor="#0D0814" />
            </linearGradient>
            <radialGradient id="atvCore" cx="50%" cy="56%" r="48%">
              <stop offset="0%" stopColor="#E879F9" stopOpacity="0.48" />
              <stop offset="45%" stopColor="#A21CAF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#07040F" stopOpacity="0" />
            </radialGradient>
            <filter id="atvGlow">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="1200" height="420" fill="url(#atvSky)" />
          <rect width="1200" height="420" fill="url(#atvCore)" />
          {/* Frozen mountain horizon & dead Outpost 31 silhouette */}
          <polygon points="0,335 190,235 370,295 570,220 790,285 990,230 1200,300 1200,420 0,420" fill="#0B0A14" />
          {/* Blacked-out Main Generator Compound ruins */}
          <g fill="#12101F" stroke="#4C1D95" strokeWidth="1.5" opacity="0.95">
            <rect x="330" y="218" width="540" height="120" rx="4" />
            <rect x="415" y="168" width="42" height="50" />
            <rect x="745" y="162" width="44" height="56" />
            <line x1="255" y1="335" x2="295" y2="145" stroke="#6B21A8" strokeWidth="3" />
            <path d="M270,152 Q295,120 326,154" fill="none" stroke="#86198F" strokeWidth="2.5" />
          </g>
          {/* Dead dark windows shattered by magenta organic mass */}
          <g fill="#050308">
            <rect x="380" y="246" width="56" height="30" rx="2" />
            <rect x="470" y="246" width="56" height="30" rx="2" />
            <rect x="674" y="246" width="56" height="30" rx="2" />
            <rect x="764" y="246" width="56" height="30" rx="2" />
          </g>
          {/* Glowing alien Thing biomass & tendrils erupting from the powerless compound */}
          <g filter="url(#atvGlow)" fill="none" strokeLinecap="round">
            <path d="M600,335 C590,265 540,220 465,172" stroke="#E879F9" strokeWidth="6" />
            <path d="M600,335 C612,260 662,212 738,164" stroke="#E879F9" strokeWidth="6" />
            <path d="M600,335 C565,288 492,292 405,274" stroke="#D946EF" strokeWidth="5" />
            <path d="M600,335 C638,288 710,295 798,270" stroke="#D946EF" strokeWidth="5" />
            <path d="M600,335 C598,248 595,185 600,118" stroke="#F0ABFC" strokeWidth="5.5" />
            <path d="M555,335 C520,250 475,212 430,130" stroke="#A21CAF" strokeWidth="3.5" />
            <path d="M645,335 C684,252 726,208 775,134" stroke="#A21CAF" strokeWidth="3.5" />
            <ellipse cx="600" cy="318" rx="74" ry="32" fill="#86198F" fillOpacity="0.55" stroke="#F0ABFC" strokeWidth="2.5" />
          </g>
          {/* Snowdrifts & glowing alien spores */}
          <path d="M0,348 Q280,315 600,346 T1200,340 L1200,420 L0,420 Z" fill="#0F0B1A" />
          {[95, 190, 290, 385, 505, 625, 735, 845, 955, 1085].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={58 + ((idx * 61) % 245)}
              r={2 + (idx % 3)}
              fill={idx % 2 === 0 ? '#F0ABFC' : '#C084FC'}
              opacity={0.45 + (idx % 3) * 0.16}
            />
          ))}
        </svg>
      );
    case 'arctic_res_no_victor':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="anvSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#030712" />
              <stop offset="60%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <radialGradient id="anvFlare" cx="50%" cy="76%" r="24%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#991B1B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#anvSky)" />
          {/* Frozen blizzard ridges */}
          <polygon points="0,315 210,215 440,290 660,205 900,285 1090,225 1200,280 1200,420 0,420" fill="#0A101D" />
          {/* Dead blacked-out Outpost 31 Generator Compound */}
          <g fill="#0D1422" stroke="#334155" strokeWidth="1.4">
            <rect x="350" y="210" width="500" height="115" rx="3" />
            <rect x="430" y="158" width="38" height="52" />
            <rect x="720" y="166" width="38" height="44" />
            <rect x="395" y="240" width="52" height="26" fill="#030712" />
            <rect x="485" y="240" width="52" height="26" fill="#030712" />
            <rect x="665" y="240" width="52" height="26" fill="#030712" />
            <rect x="755" y="240" width="52" height="26" fill="#030712" />
          </g>
          {/* Sweeping snowbanks */}
          <path d="M0,330 Q300,295 600,326 T1200,318 L1200,420 L0,420 Z" fill="#162234" />
          <path d="M0,362 Q360,338 720,364 T1200,354 L1200,420 L0,420 Z" fill="#1E2D42" />
          {/* Single dying red flare sputtering in the snow */}
          <rect width="1200" height="420" fill="url(#anvFlare)" />
          <line x1="582" y1="334" x2="614" y2="328" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="614" cy="328" r="6" fill="#FDA4AF" />
          <circle cx="614" cy="328" r="14" fill="#F43F5E" opacity="0.45" />
          {/* Blowing polar blizzard streaks */}
          {[70, 180, 310, 440, 560, 710, 840, 970, 1090].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={55 + ((idx * 47) % 230)}
              x2={x + 65}
              y2={72 + ((idx * 47) % 230)}
              stroke="#94A3B8"
              strokeWidth="1.5"
              opacity="0.28"
            />
          ))}
        </svg>
      );
    case 'arctic_res_one_victor':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="aovSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#040B16" />
              <stop offset="55%" stopColor="#0F1F36" />
              <stop offset="100%" stopColor="#162944" />
            </linearGradient>
            <linearGradient id="aovBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.62" />
              <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#aovSky)" />
          {/* Dead Outpost 31 dark silhouette behind the rescue beam */}
          <polygon points="0,320 220,225 460,295 740,218 980,288 1200,245 1200,420 0,420" fill="#0B1526" />
          <g fill="#0E1A2E" stroke="#334155" strokeWidth="1.4">
            <rect x="255" y="220" width="230" height="98" rx="3" />
            <rect x="735" y="216" width="215" height="104" rx="3" />
            <rect x="295" y="176" width="30" height="44" />
            <rect x="872" y="172" width="30" height="44" />
          </g>
          {/* Hovering Gamemaker Extraction Craft & Single Rescue Spotlight */}
          <g transform="translate(600,66)">
            <ellipse cx="0" cy="0" rx="74" ry="16" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
            <ellipse cx="0" cy="10" rx="22" ry="6" fill="#FEF08A" />
            <circle cx="-54" cy="0" r="4" fill="#38BDF8" />
            <circle cx="54" cy="0" r="4" fill="#38BDF8" />
          </g>
          <polygon points="578,76 622,76 740,368 460,368" fill="url(#aovBeam)" />
          {/* Snowfield illuminated at the base of the beam */}
          <path d="M0,336 Q300,310 600,334 T1200,328 L1200,420 L0,420 Z" fill="#162840" />
          <ellipse cx="600" cy="356" rx="138" ry="22" fill="#BAE6FD" opacity="0.28" />
          {/* Lone frost-caked human survivor standing in the extraction beam */}
          <g transform="translate(600,316)" fill="#0B1320" stroke="#E0F2FE" strokeWidth="1.8">
            <circle cx="0" cy="-34" r="10" />
            <path d="M-14,-22 L14,-22 L19,28 L-19,28 Z" />
            <line x1="12" y1="-14" x2="28" y2="-40" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Swirling snow particles caught in the rescue beam */}
          {[500, 540, 575, 622, 665, 705, 520, 645, 590, 680].map((x, idx) => (
            <circle
              key={`${x}_${idx}`}
              cx={x}
              cy={110 + ((idx * 37) % 225)}
              r={1.8 + (idx % 2)}
              fill="#F8FAFC"
              opacity={0.45 + (idx % 3) * 0.18}
            />
          ))}
        </svg>
      );
    case 'arctic_res_two_victors':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover select-none"
          role="img"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="atv2Sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#050C18" />
              <stop offset="55%" stopColor="#10213A" />
              <stop offset="100%" stopColor="#1B304D" />
            </linearGradient>
            <linearGradient id="atv2Beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.58" />
              <stop offset="58%" stopColor="#38BDF8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#atv2Sky)" />
          {/* Frozen skyline & powerless Outpost 31 */}
          <polygon points="0,322 200,226 430,292 670,214 930,286 1200,242 1200,420 0,420" fill="#0C1728" />
          <g fill="#0E1B2F" stroke="#334155" strokeWidth="1.4">
            <rect x="210" y="218" width="220" height="100" rx="3" />
            <rect x="770" y="218" width="220" height="100" rx="3" />
          </g>
          {/* Gamemaker Extraction Craft & Twin Rescue Searchlights */}
          <g transform="translate(600,62)">
            <ellipse cx="0" cy="0" rx="92" ry="18" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
            <ellipse cx="-40" cy="11" rx="18" ry="5" fill="#FDE68A" />
            <ellipse cx="40" cy="11" rx="18" ry="5" fill="#FDE68A" />
          </g>
          <polygon points="544,72 580,72 645,368 415,368" fill="url(#atv2Beam)" />
          <polygon points="620,72 656,72 785,368 555,368" fill="url(#atv2Beam)" />
          {/* Illuminated snowbank */}
          <path d="M0,336 Q300,310 600,334 T1200,328 L1200,420 L0,420 Z" fill="#172A43" />
          <ellipse cx="600" cy="356" rx="185" ry="24" fill="#BAE6FD" opacity="0.3" />
          {/* Two exhausted human survivors sitting side by side in the snow, waiting out the cold together */}
          <g transform="translate(546,326)" fill="#0B1320" stroke="#E0F2FE" strokeWidth="1.8">
            <circle cx="0" cy="-28" r="9.5" />
            <path d="M-13,-16 L13,-16 L18,22 L-18,22 Z" />
            <ellipse cx="14" cy="-34" rx="10" ry="4.5" fill="#E0F2FE" fillOpacity="0.35" stroke="none" />
          </g>
          <g transform="translate(654,326)" fill="#0B1320" stroke="#E0F2FE" strokeWidth="1.8">
            <circle cx="0" cy="-28" r="9.5" />
            <path d="M-13,-16 L13,-16 L18,22 L-18,22 Z" />
            <ellipse cx="-14" cy="-34" rx="10" ry="4.5" fill="#E0F2FE" fillOpacity="0.35" stroke="none" />
          </g>
          {/* Warm shared lantern / dying ember between the two survivors */}
          <circle cx="600" cy="344" r="5" fill="#FDE047" />
          <circle cx="600" cy="344" r="14" fill="#F59E0B" opacity="0.32" />
          {/* Snowflakes caught in the twin rescue spotlights */}
          {[460, 505, 545, 585, 615, 655, 695, 740, 520, 680].map((x, idx) => (
            <circle
              key={`${x}_${idx}`}
              cx={x}
              cy={102 + ((idx * 41) % 230)}
              r={1.8 + (idx % 2)}
              fill="#F8FAFC"
              opacity={0.42 + (idx % 3) * 0.18}
            />
          ))}
        </svg>
      );
    case 'matrix_res_smith_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#020C06" />
          {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
            <g key={x} transform={`translate(${x}, 270)`}>
              <line x1="0" y1="-250" x2="0" y2="150" stroke="#22C55E" strokeOpacity="0.16" strokeWidth="2" strokeDasharray="8 6" />
              <circle cx="0" cy="-42" r="14" fill="#0A1410" stroke="#4ADE80" strokeWidth="1.5" />
              <rect x="-12" y="-46" width="24" height="6" rx="2" fill="#020604" stroke="#86EFAC" strokeWidth="1" />
              <path d="M-24,-22 L24,-22 L32,120 L-32,120 Z" fill="#070D0A" stroke="#22C55E" strokeOpacity="0.45" strokeWidth="1.5" />
              <polygon points="0,-22 -4,14 0,24 4,14" fill="#16A34A" />
            </g>
          ))}
        </svg>
      );
    case 'matrix_res_the_one_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="mtxOneGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#16A34A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#020A05" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="#020A05" />
          <rect width="1200" height="420" fill="url(#mtxOneGlow)" />
          {[90, 210, 340, 470, 730, 860, 990, 1110].map((x, i) => (
            <line key={x} x1={x} y1="0" x2={x} y2="420" stroke="#4ADE80" strokeOpacity={0.18 + (i % 3) * 0.1} strokeWidth="2" strokeDasharray="10 8" />
          ))}
          <circle cx="600" cy="192" r="95" fill="none" stroke="#86EFAC" strokeOpacity="0.4" strokeWidth="2" />
          <g transform="translate(600,192)">
            <circle cx="0" cy="-42" r="14" fill="#041209" stroke="#BBF7D0" strokeWidth="2" />
            <path d="M-22,-22 L22,-22 L38,68 L-38,68 Z" fill="#041209" stroke="#4ADE80" strokeWidth="2" />
            {[-145, -110, -82, 82, 110, 145].map((bx, i) => (
              <g key={bx} transform={`translate(${bx}, ${(i % 3) * 26 - 26})`}>
                <circle r="13" fill="none" stroke="#BBF7D0" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse rx="5" ry="2.5" fill="#E2E8F0" />
              </g>
            ))}
          </g>
        </svg>
      );
    case 'matrix_res_one_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#03110A" />
          <rect x="0" y="290" width="1200" height="130" fill="#061910" />
          <rect x="440" y="90" width="110" height="215" fill="#072818" stroke="#4ADE80" strokeWidth="3" />
          <rect x="458" y="108" width="74" height="145" fill="#16A34A" fillOpacity="0.3" />
          <g transform="translate(635,235)">
            <circle cx="0" cy="-42" r="15" fill="#040D08" stroke="#86EFAC" strokeWidth="2" />
            <path d="M-24,-22 L24,-22 L36,75 L-36,75 Z" fill="#040D08" stroke="#4ADE80" strokeWidth="2" />
          </g>
        </svg>
      );
    case 'matrix_res_two_victors':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#03100A" />
          <polygon points="220,310 980,310 1120,420 80,420" fill="#0B1F16" stroke="#22C55E" strokeOpacity="0.45" strokeWidth="2" />
          <ellipse cx="600" cy="360" rx="190" ry="30" fill="none" stroke="#86EFAC" strokeOpacity="0.4" strokeWidth="3" />
          {[525, 675].map((x) => (
            <g key={x} transform={`translate(${x},242)`}>
              <circle cx="0" cy="-42" r="14" fill="#040D08" stroke="#86EFAC" strokeWidth="2" />
              <path d="M-22,-22 L22,-22 L32,76 L-32,76 Z" fill="#040D08" stroke="#4ADE80" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );
    case 'matrix_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#09040C" />
          <rect x="0" y="310" width="1200" height="110" fill="#14070B" />
          {[260, 480, 720, 940].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${145 + (idx % 2) * 35})`}>
              <ellipse cx="0" cy="0" rx="34" ry="22" fill="#1E1B24" stroke="#F87171" strokeWidth="2" />
              <circle cx="-10" cy="-2" r="4" fill="#EF4444" />
              <circle cx="0" cy="-5" r="5" fill="#FCA5A5" />
              <circle cx="10" cy="-2" r="4" fill="#EF4444" />
              <path d="M-24,14 C-45,55 -55,90 -40,128 M-8,18 C-16,65 -14,98 -24,136 M8,18 C16,65 14,98 24,136 M24,14 C45,55 55,90 40,128" stroke="#94A3B8" strokeWidth="3" fill="none" />
            </g>
          ))}
        </svg>
      );
    case 'dune_res_lisan_al_gaib':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="duneLisanSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B0E07" />
              <stop offset="52%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <radialGradient id="duneBlueHalo" cx="50%" cy="44%" r="36%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#0284C7" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#1B0E07" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#duneLisanSky)" />
          <circle cx="600" cy="175" r="115" fill="#FDE68A" fillOpacity="0.22" />
          <circle cx="600" cy="175" r="78" fill="#FEF3C7" fillOpacity="0.35" />
          <rect width="1200" height="420" fill="url(#duneBlueHalo)" />
          <path d="M0,305 Q290,235 600,295 T1200,285 L1200,420 L0,420 Z" fill="#78350F" />
          <path d="M0,340 Q360,295 660,338 T1200,330 L1200,420 L0,420 Z" fill="#451A03" />
          <g transform="translate(600,248)">
            <circle cx="0" cy="-42" r="14" fill="#1C1917" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="-4.5" cy="-43" r="2.2" fill="#38BDF8" />
            <circle cx="4.5" cy="-43" r="2.2" fill="#38BDF8" />
            <path d="M-24,-22 L24,-22 L42,84 L-42,84 Z" fill="#1C1917" stroke="#F59E0B" strokeWidth="2" />
            <path d="M22,-16 L68,-54" stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'dune_res_one_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="duneSoloSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#261209" />
              <stop offset="60%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#duneSoloSky)" />
          <circle cx="880" cy="128" r="68" fill="#FEF3C7" fillOpacity="0.65" />
          <path d="M0,295 Q320,245 640,290 T1200,275 L1200,420 L0,420 Z" fill="#7C2D12" />
          <path d="M0,340 Q420,285 780,345 T1200,320 L1200,420 L0,420 Z" fill="#431407" />
          <g transform="translate(560,255)">
            <circle cx="0" cy="-40" r="13" fill="#1C1917" stroke="#FDE68A" strokeWidth="1.5" />
            <circle cx="-4" cy="-41" r="1.8" fill="#38BDF8" />
            <circle cx="4" cy="-41" r="1.8" fill="#38BDF8" />
            <path d="M-20,-22 L20,-22 L34,78 L-34,78 Z" fill="#1C1917" stroke="#D97706" strokeWidth="1.5" />
          </g>
        </svg>
      );
    case 'dune_res_two_victors':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="duneDualSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E100A" />
              <stop offset="58%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#duneDualSky)" />
          <circle cx="600" cy="140" r="76" fill="#FDE68A" fillOpacity="0.52" />
          <path d="M0,288 L220,220 L380,290 L820,290 L980,218 L1200,288 L1200,420 L0,420 Z" fill="#5C240E" />
          <path d="M0,335 Q360,295 600,332 T1200,326 L1200,420 L0,420 Z" fill="#3B1508" />
          {[525, 675].map((x) => (
            <g key={x} transform={`translate(${x},255)`}>
              <circle cx="0" cy="-40" r="13" fill="#1C1917" stroke="#38BDF8" strokeWidth="1.5" />
              <path d="M-20,-22 L20,-22 L30,74 L-30,74 Z" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      );
    case 'dune_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="duneWormSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#180A05" />
              <stop offset="55%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#duneWormSky)" />
          <path d="M0,300 Q300,260 600,305 T1200,290 L1200,420 L0,420 Z" fill="#5C240E" />
          <g transform="translate(600,225)">
            <ellipse cx="0" cy="18" rx="145" ry="135" fill="#291208" stroke="#D97706" strokeWidth="5" />
            <ellipse cx="0" cy="18" rx="108" ry="102" fill="#140704" stroke="#F59E0B" strokeWidth="3" strokeDasharray="10 8" />
            <ellipse cx="0" cy="18" rx="68" ry="64" fill="#0A0302" stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="6 7" />
          </g>
        </svg>
      );
    default: {
      if (bannerStyle === 'realistic') {
        const realisticEntry = REALISTIC_BIOME_BANNER_MAP[kind];
        if (realisticEntry) {
          return realisticEntry.nightVeilClass
            ? withNightVeil(realisticEntry.src, realisticEntry.nightVeilClass)
            : <PhotoBanner src={realisticEntry.src} alt={alt} />;
        }
      }
      if (isThemeResultBannerKey(kind)) {
        return <ThemeResultVectorBanner kind={kind} alt={alt} />;
      }
      if (isMegaBiomeBannerKey(kind)) {
        return <MegaBiomeBannerVisual kind={kind} isNight={isNight} bannerStyle={bannerStyle} />;
      }
      if (isExtraBiomeBannerKey(kind)) {
        return <ExtraBiomeBannerVisual kind={kind} isNight={isNight} bannerStyle={bannerStyle} />;
      }
      return <PhotoBanner src={cornucopiaHeroImg} alt={alt} />;
    }
  }
}

export interface BannerPreviewByKeyProps {
  bannerKey: string;
  isNight?: boolean;
  alt?: string;
  bannerStyleOverride?: BannerStyle;
  activeWeather?: PageWeatherState;
  showEffects?: boolean;
  arenaThemeId?: ArenaThemeId;
  expanded?: boolean;
  className?: string;
}

export const BannerPreviewByKey: React.FC<BannerPreviewByKeyProps> = ({
  bannerKey,
  isNight = false,
  alt = 'Arena Banner',
  bannerStyleOverride,
  activeWeather,
  showEffects = false,
  arenaThemeId,
  expanded = false,
  className,
}) => {
  const [savedStyle] = useBannerStyle();
  const effectiveStyle = bannerStyleOverride ?? savedStyle;

  let resolvedKey = bannerKey;
  if (isNight) {
    if (bannerKey === 'cornucopia_day') resolvedKey = 'cornucopia_night';
    else if (bannerKey === 'forest_day') resolvedKey = 'forest_night';
    else if (bannerKey === 'field_day') resolvedKey = 'field_night';
    else if (bannerKey === 'lake_day') resolvedKey = 'lake_night';
  }
  return (
    <div className={`relative w-full h-full overflow-hidden ${className ?? ''}`}>
      {renderBannerGraphic(resolvedKey, isNight, alt, effectiveStyle)}
      {showEffects && activeWeather && (
        <WeatherOverlay
          activeWeather={activeWeather}
          arenaThemeId={arenaThemeId}
          variant="banner"
          expanded={expanded}
        />
      )}
    </div>
  );
};

export const PhaseBannerVisual: React.FC<PhaseBannerVisualProps> = ({
  page,
  expanded = false,
}) => {
  const [bannerStyle] = useBannerStyle();
  const kind = resolveBannerKind(page);
  const theme = getArenaTheme(page.arenaThemeId);
  const isNight = page.kind === 'night';

  return (
    <div className="relative w-full h-full overflow-hidden">
      {renderBannerGraphic(kind, isNight, page.title, bannerStyle)}
      {page.arenaThemeId && page.arenaThemeId !== 'classic' && !page.activeWeather?.isBloodMoon && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor:
              page.kind === 'night' ? theme.nightOverlayTint : theme.dayOverlayTint,
          }}
        />
      )}
      <WeatherOverlay
        activeWeather={
          page.activeWeather ??
          (page.kind === 'bloodbath'
            ? {
                hazardName: 'The Bloodbath',
                hazardLocation: 'cornucopia',
                hazardLocations: ['cornucopia'],
                hazardEventId: 'bloodbath',
              }
            : undefined)
        }
        arenaThemeId={page.arenaThemeId}
        variant="banner"
        expanded={expanded}
      />
    </div>
  );
};
