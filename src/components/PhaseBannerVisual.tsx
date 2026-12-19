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
]);

function resolveBannerKind(page: SimulationPage): BannerKind {
  if (page.kind === 'training') return 'training';
  if (page.activeWeather?.isBloodMoon && page.kind === 'night') return 'blood_moon';
  if (page.kind === 'fallen') return 'fallen';

  const theme = getArenaTheme(page.arenaThemeId);
  const eventKey = (page.activeWeather?.hazardEventId ?? '').toLowerCase();
  const titleLower = page.title.toLowerCase();

  // Direct Godzilla Kaiju event banner resolution (arrivals, clashes, rampage)
  if (eventKey.startsWith('mb_godzilla_tokyo_') || eventKey.startsWith('godzilla_tokyo_')) {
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
    default: {
      if (bannerStyle === 'realistic') {
        const realisticEntry = REALISTIC_BIOME_BANNER_MAP[kind];
        if (realisticEntry) {
          return realisticEntry.nightVeilClass
            ? withNightVeil(realisticEntry.src, realisticEntry.nightVeilClass)
            : <PhotoBanner src={realisticEntry.src} alt={alt} />;
        }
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
