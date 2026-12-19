import React, { useState } from 'react';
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
import tidalWaveImg from '../assets/images/event_tidal_wave_1796908422668.jpg';
import tornadoImg from '../assets/images/event_tornado_1796908422658.jpg';
import muttsUnleashedImg from '../assets/images/final_mutts_unleashed_1796577875629.jpg';
import lizardMuttsImg from '../assets/images/final_lizard_mutts_1796908424188.jpg';
// Desert biome banners
import desertArenaImg from '../assets/images/theme_desert_arena_1797306362159.jpg';
import desertCanyonImg from '../assets/images/desert_canyon_biome_1797347414667.jpg';
import desertDunesImg from '../assets/images/desert_dunes_biome_1797347417013.jpg';
import desertOasisImg from '../assets/images/desert_oasis_biome_1797312338323.jpg';
import desertSandstormImg from '../assets/images/desert_sandstorm_event_1797312340527.jpg';
import desertScorpionsImg from '../assets/images/desert_scorpions_event_1797323050426.jpg';
import desertGeyserImg from '../assets/images/desert_geyser_event_1797323051236.jpg';
import desertSolarFlareImg from '../assets/images/desert_solar_flare_event_1797347418772.jpg';
import desertSinkholeImg from '../assets/images/desert_sinkhole_event_1797347416926.jpg';
import desertGlassLightningImg from '../assets/images/desert_glass_lightning_1797413726504.jpg';
import desertSandwormsImg from '../assets/images/desert_sandworms_1797413728648.jpg';
// Tundra biome banners
import tundraArenaImg from '../assets/images/theme_tundra_arena_1797306361496.jpg';
import tundraTaigaImg from '../assets/images/tundra_taiga_biome_1797347417575.jpg';
import tundraGlacierImg from '../assets/images/tundra_glacier_biome_1797347419663.jpg';
import tundraAvalancheImg from '../assets/images/tundra_avalanche_event_1797312342020.jpg';
import tundraCryoImg from '../assets/images/tundra_cryo_event_1797323051276.jpg';
import tundraIceCrackImg from '../assets/images/tundra_ice_crack_event_1797323053600.jpg';
import tundraBlizzardImg from '../assets/images/tundra_blizzard_event_1797347422260.jpg';
import tundraCrevasseImg from '../assets/images/tundra_crevasse_event_1797347419482.jpg';
import tundraAuroraBlackoutImg from '../assets/images/tundra_aurora_blackout_1797413730645.jpg';
// Jungle biome banners
import jungleArenaImg from '../assets/images/theme_jungle_arena_1797306362264.jpg';
import jungleCanopyImg from '../assets/images/jungle_canopy_biome_1797312341348.jpg';
import jungleMarshImg from '../assets/images/jungle_marsh_biome_1797347444038.jpg';
import jungleRiverImg from '../assets/images/jungle_river_biome_1797347442977.jpg';
import jungleMonsoonImg from '../assets/images/jungle_monsoon_event_1797312341888.jpg';
import jungleSporesImg from '../assets/images/jungle_spores_event_1797323053152.jpg';
import jungleVinesImg from '../assets/images/jungle_vines_event_1797347443315.jpg';
import jungleWildfireImg from '../assets/images/jungle_wildfire_event_1797347446154.jpg';
import junglePiranhaFloodImg from '../assets/images/jungle_piranha_flood_1797413727825.jpg';
// Ruins biome banners
import ruinsArenaImg from '../assets/images/theme_ruins_arena_1797306364266.jpg';
import ruinsTowersImg from '../assets/images/ruins_towers_biome_1797347444259.jpg';
import ruinsReservoirImg from '../assets/images/ruins_reservoir_biome_1797347445406.jpg';
import ruinsCollapseImg from '../assets/images/ruins_collapse_event_1797312341695.jpg';
import ruinsChlorineImg from '../assets/images/ruins_chlorine_event_1797323054578.jpg';
import ruinsArcStormImg from '../assets/images/ruins_arc_storm_event_1797347444297.jpg';
import ruinsDemolitionImg from '../assets/images/ruins_demolition_event_1797347446359.jpg';
import ruinsPeacekeeperDronesImg from '../assets/images/ruins_peacekeeper_drones_1797413730023.jpg';
import ruinsGlassDowndraftImg from '../assets/images/ruins_glass_downdraft_1797413729829.jpg';
// Special weather
import bloodMoonImg from '../assets/images/weather_blood_moon_1797306364412.jpg';
import { getArenaTheme } from '../engine/arenaThemes';
import { SimulationPage } from '../engine/types';
import { WeatherOverlay } from './WeatherOverlay';

interface PhaseBannerVisualProps {
  page: SimulationPage;
}

type BannerKind =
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
  // Volcano
  | 'theme_volcano'
  | 'volcano_basalt'
  | 'volcano_ash_flats'
  | 'volcano_springs'
  | 'volcano_pyroclastic'
  | 'volcano_sulfur_gas'
  | 'volcano_lava_fissure'
  // Archipelago
  | 'theme_archipelago'
  | 'archipelago_mangrove'
  | 'archipelago_sandbars'
  | 'archipelago_lagoon'
  | 'archipelago_lightning'
  | 'archipelago_blood_rain'
  | 'archipelago_tidal'
  // Bayou
  | 'theme_bayou'
  | 'bayou_cypress'
  | 'bayou_marsh'
  | 'bayou_blackwater'
  | 'bayou_bog_gas'
  | 'bayou_leech_flood'
  // Cavern
  | 'theme_cavern'
  | 'cavern_labyrinth'
  | 'cavern_fungus'
  | 'cavern_river'
  | 'cavern_cave_in'
  | 'cavern_spores'
  // Alpine
  | 'theme_alpine'
  | 'alpine_cliffside'
  | 'alpine_ridge'
  | 'alpine_tarn'
  | 'alpine_rockslide'
  | 'alpine_whiteout'
  | 'alpine_lightning'
  // Biodome
  | 'theme_biodome'
  | 'biodome_kelp'
  | 'biodome_walkway'
  | 'biodome_trench'
  | 'biodome_breach'
  | 'biodome_arc'
  // Moor
  | 'theme_moor'
  | 'moor_deadwood'
  | 'moor_barrows'
  | 'moor_tarn'
  | 'moor_brambles'
  | 'moor_fog'
  // Savanna
  | 'theme_savanna'
  | 'savanna_acacia'
  | 'savanna_plains'
  | 'savanna_watering_hole'
  | 'savanna_brushfire'
  | 'savanna_drought'
  | 'savanna_stampede';

const DIRECT_BANNER_KEYS: ReadonlySet<string> = new Set<BannerKind>([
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
  'theme_volcano',
  'volcano_basalt',
  'volcano_ash_flats',
  'volcano_springs',
  'volcano_pyroclastic',
  'volcano_sulfur_gas',
  'volcano_lava_fissure',
  'theme_archipelago',
  'archipelago_mangrove',
  'archipelago_sandbars',
  'archipelago_lagoon',
  'archipelago_lightning',
  'archipelago_blood_rain',
  'archipelago_tidal',
  'theme_bayou',
  'bayou_cypress',
  'bayou_marsh',
  'bayou_blackwater',
  'bayou_bog_gas',
  'bayou_leech_flood',
  'theme_cavern',
  'cavern_labyrinth',
  'cavern_fungus',
  'cavern_river',
  'cavern_cave_in',
  'cavern_spores',
  'theme_alpine',
  'alpine_cliffside',
  'alpine_ridge',
  'alpine_tarn',
  'alpine_rockslide',
  'alpine_whiteout',
  'alpine_lightning',
  'theme_biodome',
  'biodome_kelp',
  'biodome_walkway',
  'biodome_trench',
  'biodome_breach',
  'biodome_arc',
  'theme_moor',
  'moor_deadwood',
  'moor_barrows',
  'moor_tarn',
  'moor_brambles',
  'moor_fog',
  'theme_savanna',
  'savanna_acacia',
  'savanna_plains',
  'savanna_watering_hole',
  'savanna_brushfire',
  'savanna_drought',
  'savanna_stampede',
]);

function resolveBannerKind(page: SimulationPage): BannerKind {
  if (page.kind === 'training') return 'training';
  if (page.activeWeather?.isBloodMoon && page.kind === 'night') return 'blood_moon';
  if (page.kind === 'fallen') return 'fallen';

  const theme = getArenaTheme(page.arenaThemeId);
  const eventKey = (page.activeWeather?.hazardEventId ?? '').toLowerCase();
  const titleLower = page.title.toLowerCase();

  // Direct exact lookup against active theme's arenaEvents and finalEvents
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
    if (matchedArea && DIRECT_BANNER_KEYS.has(matchedArea.bannerKey)) {
      return matchedArea.bannerKey as BannerKind;
    }

    const matchedFinal = theme.finalEvents.find(
      (fe) =>
        fe.id.toLowerCase() === eventKey ||
        fe.bannerKey.toLowerCase() === eventKey ||
        titleLower.includes(fe.title.toLowerCase())
    );
    if (matchedFinal && DIRECT_BANNER_KEYS.has(matchedFinal.bannerKey)) {
      return matchedFinal.bannerKey as BannerKind;
    }

    // Fallback keyword mapping for legacy saved games
    if (DIRECT_BANNER_KEYS.has(eventKey)) return eventKey as BannerKind;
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

  // Non-classic Arena Theme location-specific banners via theme.locationBannerKeys
  const loc =
    page.kind === 'bloodbath'
      ? 'cornucopia'
      : page.bannerLocation ?? (page.kind === 'night' ? 'lake' : 'forest');

  if (theme.id !== 'classic') {
    const locKey = theme.locationBannerKeys[loc];
    if (DIRECT_BANNER_KEYS.has(locKey)) {
      return locKey as BannerKind;
    }
  }

  // Classic Temperate Arena (100% preserved)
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

const AcidicFogVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="acidSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#091116" />
        <stop offset="55%" stopColor="#122826" />
        <stop offset="100%" stopColor="#1B3D2F" />
      </linearGradient>
      <radialGradient id="acidGlow" cx="55%" cy="68%" r="55%">
        <stop offset="0%" stopColor="#84CC16" stopOpacity="0.45" />
        <stop offset="45%" stopColor="#22C55E" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#0B1917" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="acidWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#14352B" />
        <stop offset="100%" stopColor="#071012" />
      </linearGradient>
      <filter id="fogBlur"><feGaussianBlur stdDeviation="18" /></filter>
    </defs>
    <rect width="1200" height="400" fill="url(#acidSky)" />
    <rect width="1200" height="400" fill="url(#acidGlow)" />
    <path d="M0,210 L140,145 L290,185 L470,120 L650,175 L840,130 L1020,170 L1200,140 L1200,260 L0,260 Z" fill="#0D191B" opacity="0.9" />
    <rect x="0" y="245" width="1200" height="155" fill="url(#acidWater)" />
    <g filter="url(#fogBlur)">
      <ellipse cx="220" cy="245" rx="280" ry="52" fill="#65A30D" opacity="0.42" />
      <ellipse cx="640" cy="230" rx="340" ry="58" fill="#84CC16" opacity="0.34" />
      <ellipse cx="990" cy="255" rx="290" ry="48" fill="#4ADE80" opacity="0.28" />
    </g>
    <g fill="#080E10">
      <polygon points="75,260 95,120 115,260" />
      <polygon points="1030,262 1052,115 1072,262" />
    </g>
  </svg>
);

const DustStormVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={fieldImg} alt="Dust Storm sweeping across the fields" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="dustWall" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#92400E" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#B45309" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#1C1917" stopOpacity="0.25" />
        </linearGradient>
        <filter id="dustBlur"><feGaussianBlur stdDeviation="20" /></filter>
      </defs>
      <rect width="1200" height="400" fill="url(#dustWall)" />
      <g filter="url(#dustBlur)">
        <ellipse cx="180" cy="200" rx="340" ry="180" fill="#D97706" opacity="0.55" />
        <ellipse cx="490" cy="245" rx="360" ry="145" fill="#92400E" opacity="0.6" />
      </g>
    </svg>
  </div>
);

const ShrinkingDomeVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="domeSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#070B14" />
        <stop offset="60%" stopColor="#0E1726" />
        <stop offset="100%" stopColor="#162235" />
      </linearGradient>
      <radialGradient id="domeField" cx="50%" cy="62%" r="55%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.08" />
        <stop offset="58%" stopColor="#0EA5E9" stopOpacity="0.22" />
        <stop offset="82%" stopColor="#22D3EE" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#082F49" stopOpacity="0.9" />
      </radialGradient>
      <radialGradient id="cornucopiaCenterGlow" cx="50%" cy="76%" r="24%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.7" />
        <stop offset="55%" stopColor="#D4AF37" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#domeSky)" />
    <rect width="1200" height="400" fill="url(#cornucopiaCenterGlow)" />
    <path d="M0,290 L180,230 L340,265 L520,250 L680,255 L860,220 L1050,260 L1200,235 L1200,400 L0,400 Z" fill="#0B111A" />
    <path d="M555,305 L610,248 L645,260 L618,288 L642,305 Z" fill="#D4AF37" opacity="0.85" />
    <ellipse cx="600" cy="345" rx="520" ry="295" fill="url(#domeField)" stroke="#38BDF8" strokeWidth="3" strokeOpacity="0.85" />
    <ellipse cx="600" cy="345" rx="430" ry="245" fill="none" stroke="#7DD3FC" strokeWidth="1.5" strokeDasharray="14 10" strokeOpacity="0.65" />
  </svg>
);

const FloodedArenaVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="floodSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#09131C" />
        <stop offset="50%" stopColor="#102536" />
        <stop offset="100%" stopColor="#0F3547" />
      </linearGradient>
      <linearGradient id="floodWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0E4A5C" />
        <stop offset="45%" stopColor="#0A2E3D" />
        <stop offset="100%" stopColor="#05131B" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#floodSky)" />
    <path d="M540,215 L608,132 L660,152 L620,192 L675,215 Z" fill="#D4AF37" opacity="0.9" />
    <path d="M0,210 Q150,195 300,212 T600,208 T900,214 T1200,204 L1200,400 L0,400 Z" fill="url(#floodWater)" />
    <g fill="#F59E0B" opacity="0.9">
      <circle cx="246" cy="292" r="2.3" />
      <circle cx="458" cy="322" r="2.5" />
      <circle cx="776" cy="282" r="2.2" />
      <circle cx="928" cy="332" r="2.6" />
    </g>
  </svg>
);

const BirdSwarmVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="birdSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1A0B12" />
        <stop offset="52%" stopColor="#451A1D" />
        <stop offset="100%" stopColor="#141820" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#birdSky)" />
    <path d="M0,310 L210,255 L420,288 L595,272 L780,285 L990,248 L1200,290 L1200,400 L0,400 Z" fill="#0B0E14" />
    <g fill="#090A0F">
      {[
        [180, 120, 1.3, -12], [310, 145, 1.1, -6], [465, 155, 0.85, -18],
        [590, 125, 1.5, -8], [720, 140, 1.6, -15], [850, 165, 1.35, -10], [1020, 145, 0.95, -5],
      ].map(([x, y, s, rot], i) => (
        <path key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M-24,4 Q-10,-14 0,-3 Q10,-14 24,4 Q10,-4 0,3 Q-10,-4 -24,4 Z" />
      ))}
    </g>
  </svg>
);

const BlizzardVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="blizzSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="55%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <radialGradient id="heatField" cx="55%" cy="70%" r="28%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#blizzSky)" />
    <rect width="1200" height="400" fill="url(#heatField)" />
    <path d="M0,260 L150,175 L290,235 L460,160 L640,245 L820,165 L1010,230 L1200,170 L1200,400 L0,400 Z" fill="#1E293B" />
    <path d="M620,275 L665,222 L695,236 L670,258 L698,276 Z" fill="#D4AF37" opacity="0.9" />
  </svg>
);

const FallenMemorialVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="fallenSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#070B12" />
        <stop offset="65%" stopColor="#101827" />
        <stop offset="100%" stopColor="#182232" />
      </linearGradient>
      <linearGradient id="fallenBeam" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#fallenSky)" />
    <polygon points="280,310 340,310 410,0 210,0" fill="url(#fallenBeam)" />
    <polygon points="840,310 900,310 980,0 760,0" fill="url(#fallenBeam)" />
    <path d="M0,295 L220,235 L430,270 L615,245 L825,275 L1030,232 L1200,268 L1200,400 L0,400 Z" fill="#0A0F16" />
  </svg>
);

const TrainingHallVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="trainBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0D1219" />
        <stop offset="50%" stopColor="#1B1E2A" />
        <stop offset="100%" stopColor="#0E141E" />
      </linearGradient>
      <radialGradient id="stageSpotlight" cx="50%" cy="22%" r="60%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.45" />
        <stop offset="55%" stopColor="#D4AF37" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#0D1219" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#trainBg)" />
    <rect width="1200" height="400" fill="url(#stageSpotlight)" />
    <polygon points="360,400 480,0 560,0 440,400" fill="#D4AF37" opacity="0.08" />
    <polygon points="760,400 640,0 720,0 840,400" fill="#D4AF37" opacity="0.08" />
    <ellipse cx="600" cy="365" rx="420" ry="42" fill="#D4AF37" opacity="0.14" />
    <line x1="0" y1="340" x2="1200" y2="340" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="1.5" />
  </svg>
);

const MirageOasisPoisonVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={desertOasisImg} alt="Mirage Oasis Poisoning" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="mirageToxicVeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#082F2C" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#0F766E" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#84CC16" stopOpacity="0.58" />
        </linearGradient>
        <filter id="mirageBlur"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <rect width="1200" height="400" fill="url(#mirageToxicVeil)" />
      <g filter="url(#mirageBlur)">
        <ellipse cx="260" cy="285" rx="280" ry="62" fill="#2DD4BF" opacity="0.45" />
        <ellipse cx="640" cy="260" rx="340" ry="68" fill="#A3E635" opacity="0.38" />
        <ellipse cx="970" cy="295" rx="260" ry="54" fill="#14B8A6" opacity="0.44" />
      </g>
      <g stroke="#CCFBF1" strokeOpacity="0.35" strokeWidth="1.5" fill="none">
        <path d="M0,255 Q240,235 480,255 T960,250 T1200,260" />
        <path d="M0,295 Q300,275 600,295 T1200,290" />
      </g>
    </svg>
  </div>
);

const CanyonCollapseVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={desertCanyonImg} alt="Collapsing Canyon Rim" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="canyonChasm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C0A04" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#431407" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#090402" stopOpacity="0.94" />
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#canyonChasm)" />
      <polygon points="0,400 0,210 260,245 385,365 560,270 675,270 810,375 940,240 1200,205 1200,400" fill="#120704" opacity="0.88" />
      <polyline points="260,245 340,295 385,365 445,320" fill="none" stroke="#FB923C" strokeWidth="3" strokeOpacity="0.65" />
      <polyline points="940,240 865,305 810,375 745,315" fill="none" stroke="#F97316" strokeWidth="3" strokeOpacity="0.65" />
    </svg>
  </div>
);

const CryoGeyserVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={tundraIceCrackImg} alt="Cryo-Geyser Eruption" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="cryoPlume" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0" />
        </linearGradient>
        <filter id="geyserSteamBlur"><feGaussianBlur stdDeviation="12" /></filter>
      </defs>
      <rect width="1200" height="400" fill="rgba(7, 25, 48, 0.42)" />
      <g filter="url(#geyserSteamBlur)">
        <polygon points="210,400 285,55 360,400" fill="url(#cryoPlume)" />
        <polygon points="525,400 610,18 695,400" fill="url(#cryoPlume)" />
        <polygon points="845,400 925,70 1005,400" fill="url(#cryoPlume)" />
      </g>
      <ellipse cx="610" cy="365" rx="460" ry="48" fill="#7DD3FC" opacity="0.28" filter="url(#geyserSteamBlur)" />
    </svg>
  </div>
);

const FrostStalkersVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={tundraTaigaImg} alt="Frost-Stalker Pack Hunt" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <rect width="1200" height="400" fill="rgba(5, 16, 34, 0.68)" />
      <g fill="#7DD3FC">
        {[
          [240, 245], [260, 245],
          [425, 222], [445, 222],
          [615, 255], [637, 255],
          [795, 232], [815, 232],
          [960, 250], [978, 250],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={idx % 2 === 0 ? 4.2 : 4.2} opacity="0.95" />
        ))}
      </g>
      <path d="M0,335 Q300,285 600,320 T1200,305 L1200,400 L0,400 Z" fill="#071324" opacity="0.82" />
    </svg>
  </div>
);

const ArmyAntSwarmVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={jungleMarshImg} alt="Army Ant Swarm March" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="antTide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C0906" stopOpacity="0.25" />
          <stop offset="48%" stopColor="#450A0A" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#090404" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#antTide)" />
      <path d="M0,265 Q180,225 360,255 T740,242 T1200,258 L1200,400 L0,400 Z" fill="#180807" opacity="0.88" />
      <g fill="#DC2626" opacity="0.65">
        {Array.from({ length: 42 }, (_, i) => (
          <ellipse
            key={i}
            cx={(i * 31 + 17) % 1180}
            cy={265 + ((i * 23) % 120)}
            rx={3.5}
            ry={1.8}
            transform={`rotate(${(i % 5) * 12 - 20} ${(i * 31 + 17) % 1180} ${265 + ((i * 23) % 120)})`}
          />
        ))}
      </g>
    </svg>
  </div>
);

const ApexPanthersVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={jungleCanopyImg} alt="Apex Stalker Mutts" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <rect width="1200" height="400" fill="rgba(4, 20, 14, 0.72)" />
      <g fill="#F59E0B">
        {[
          [285, 220], [307, 220],
          [565, 240], [589, 240],
          [855, 212], [877, 212],
        ].map(([cx, cy], idx) => (
          <ellipse key={idx} cx={cx} cy={cy} rx="6" ry="3.2" opacity="0.95" />
        ))}
      </g>
      <g stroke="#10B981" strokeOpacity="0.22" strokeWidth="2.5" fill="none">
        <path d="M120,0 Q150,150 95,320" />
        <path d="M1040,0 Q1010,165 1070,340" />
      </g>
    </svg>
  </div>
);

const SteelHoundsVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={ruinsCollapseImg} alt="Steel-Jaw Hound Mutts" />
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <rect width="1200" height="400" fill="rgba(10, 12, 18, 0.68)" />
      <g fill="#EF4444">
        {[
          [260, 250], [282, 250],
          [495, 232], [517, 232],
          [725, 246], [747, 246],
          [930, 238], [950, 238],
        ].map(([cx, cy], idx) => (
          <rect key={idx} x={cx - 5} y={cy - 2.5} width="10" height="5" rx="2" opacity="0.95" />
        ))}
      </g>
      <path d="M0,330 L240,295 L510,320 L780,290 L1020,315 L1200,288 L1200,400 L0,400 Z" fill="#0B0E14" opacity="0.82" />
    </svg>
  </div>
);

const NewBiomeAtmosphericVisual: React.FC<{
  biome: 'volcano' | 'archipelago' | 'bayou' | 'cavern' | 'alpine' | 'biodome' | 'moor' | 'savanna';
  variant: string;
  isNight: boolean;
}> = ({ biome, variant, isNight }) => {
  const isEvent =
    variant.includes('pyroclastic') ||
    variant.includes('sulfur') ||
    variant.includes('fissure') ||
    variant.includes('lightning') ||
    variant.includes('blood_rain') ||
    variant.includes('tidal') ||
    variant.includes('bog_gas') ||
    variant.includes('leech') ||
    variant.includes('cave_in') ||
    variant.includes('spores') ||
    variant.includes('rockslide') ||
    variant.includes('whiteout') ||
    variant.includes('breach') ||
    variant.includes('arc') ||
    variant.includes('brambles') ||
    variant.includes('fog') ||
    variant.includes('brushfire') ||
    variant.includes('drought') ||
    variant.includes('stampede');

  const palettes: Record<
    typeof biome,
    { skyTop: string; skyMid: string; skyBot: string; glow: string; ridgeFar: string; ridgeNear: string; accent: string }
  > = {
    volcano: {
      skyTop: isNight ? '#0B0404' : '#1E0907',
      skyMid: isEvent ? '#6B1D0E' : '#3B120C',
      skyBot: '#140806',
      glow: variant.includes('sulfur') ? '#EAB308' : '#FF5A1F',
      ridgeFar: '#240E0A',
      ridgeNear: '#120706',
      accent: '#FB923C',
    },
    archipelago: {
      skyTop: isNight ? '#040E1A' : '#0A2538',
      skyMid: variant.includes('blood_rain') ? '#4C1018' : '#0F4C5C',
      skyBot: '#061D29',
      glow: variant.includes('blood_rain') ? '#EF4444' : '#2DD4BF',
      ridgeFar: '#0C3240',
      ridgeNear: '#061A22',
      accent: '#F59E0B',
    },
    bayou: {
      skyTop: isNight ? '#050C09' : '#0E1F18',
      skyMid: variant.includes('bog_gas') ? '#1E3A1E' : '#163026',
      skyBot: '#091410',
      glow: '#84CC16',
      ridgeFar: '#10241C',
      ridgeNear: '#08130E',
      accent: '#A3E635',
    },
    cavern: {
      skyTop: '#050714',
      skyMid: '#0F1838',
      skyBot: '#080C1F',
      glow: variant.includes('spores') ? '#E879F9' : '#22D3EE',
      ridgeFar: '#131D42',
      ridgeNear: '#090E21',
      accent: '#67E8F9',
    },
    alpine: {
      skyTop: isNight ? '#060C18' : '#122238',
      skyMid: variant.includes('whiteout') ? '#334155' : '#1E3A5F',
      skyBot: '#0E1726',
      glow: variant.includes('lightning') ? '#FDE047' : '#93C5FD',
      ridgeFar: '#1E2D45',
      ridgeNear: '#0F172A',
      accent: '#E0F2FE',
    },
    biodome: {
      skyTop: '#040D14',
      skyMid: variant.includes('arc') ? '#0E2E42' : '#0A2633',
      skyBot: '#05151E',
      glow: variant.includes('breach') ? '#38BDF8' : '#34D399',
      ridgeFar: '#0D2E3D',
      ridgeNear: '#061822',
      accent: '#67E8F9',
    },
    moor: {
      skyTop: isNight ? '#0A0712' : '#191326',
      skyMid: '#2D2340',
      skyBot: '#120E1A',
      glow: '#C084FC',
      ridgeFar: '#211A30',
      ridgeNear: '#110D19',
      accent: '#FDBA74',
    },
    savanna: {
      skyTop: isNight ? '#120B08' : '#2E160B',
      skyMid: variant.includes('brushfire') ? '#7C2D12' : '#59280F',
      skyBot: '#1A0F08',
      glow: '#F59E0B',
      ridgeFar: '#3B1E0D',
      ridgeNear: '#1A0E07',
      accent: '#FDE047',
    },
  };

  const p = palettes[biome];
  const uid = `nb_${biome}_${variant}`;

  return (
    <div className="relative w-full h-full">
      <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="58%" stopColor={p.skyMid} />
            <stop offset="100%" stopColor={p.skyBot} />
          </linearGradient>
          <radialGradient id={`${uid}_glow`} cx="52%" cy="62%" r="55%">
            <stop offset="0%" stopColor={p.glow} stopOpacity={isEvent ? 0.58 : 0.34} />
            <stop offset="55%" stopColor={p.glow} stopOpacity={isEvent ? 0.2 : 0.1} />
            <stop offset="100%" stopColor={p.skyBot} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="400" fill={`url(#${uid}_sky)`} />
        <rect width="1200" height="400" fill={`url(#${uid}_glow)`} />

        {/* Biome-specific architectural / landscape silhouettes */}
        {biome === 'volcano' && (
          <>
            <path d="M0,310 L170,210 L350,255 L520,105 L670,105 L840,250 L1030,195 L1200,295 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            <path d="M555,108 Q595,180 570,270 Q600,325 635,400" stroke="#FF5A1F" strokeWidth="10" fill="none" opacity="0.82" />
            <path d="M590,108 Q620,190 660,295 Q690,340 715,400" stroke="#FACC15" strokeWidth="4" fill="none" opacity="0.72" />
            <path d="M0,330 L240,285 L490,320 L740,290 L980,315 L1200,280 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}

        {biome === 'archipelago' && (
          <>
            <circle cx="600" cy="210" r="140" fill="none" stroke={p.accent} strokeWidth="2" strokeDasharray="16 12" opacity="0.35" />
            <circle cx="600" cy="210" r="95" fill="none" stroke={p.glow} strokeWidth="1.5" opacity="0.4" />
            <path d="M0,250 Q180,215 360,248 T720,242 T1060,250 L1200,240 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            <path d="M0,285 Q150,268 300,288 T600,284 T900,290 T1200,278 L1200,400 L0,400 Z" fill={p.ridgeNear} />
            <path d="M545,258 L600,195 L655,258 Z" fill={p.accent} opacity="0.65" />
          </>
        )}

        {biome === 'bayou' && (
          <>
            <path d="M0,255 L1200,255 L1200,400 L0,400 Z" fill={p.ridgeFar} opacity="0.85" />
            <g fill={p.ridgeNear}>
              <rect x="130" y="70" width="22" height="240" />
              <rect x="340" y="95" width="18" height="220" />
              <rect x="850" y="80" width="24" height="235" />
              <rect x="1040" y="100" width="18" height="215" />
            </g>
            <g fill={p.glow} opacity="0.7">
              <circle cx="260" cy="210" r="4" />
              <circle cx="540" cy="185" r="5" />
              <circle cx="715" cy="225" r="3.5" />
              <circle cx="940" cy="195" r="4.5" />
            </g>
            <path d="M0,310 Q300,292 600,312 T1200,304 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}

        {biome === 'cavern' && (
          <>
            <path d="M0,0 L1200,0 L1200,105 L1080,65 L970,130 L840,55 L700,120 L560,60 L410,135 L250,55 L120,120 L0,75 Z" fill={p.ridgeNear} />
            <path d="M0,320 L160,245 L290,295 L460,210 L620,285 L790,220 L950,290 L1110,235 L1200,295 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            <g fill={p.glow} opacity="0.72">
              <polygon points="445,305 462,215 478,305" />
              <polygon points="772,315 790,225 808,315" />
              <circle cx="290" cy="295" r="9" />
              <circle cx="620" cy="285" r="11" />
              <circle cx="950" cy="290" r="8" />
            </g>
          </>
        )}

        {biome === 'alpine' && (
          <>
            <path d="M0,320 L160,155 L310,245 L490,95 L665,215 L830,115 L1015,235 L1140,145 L1200,220 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            <path d="M440,142 L490,95 L538,142 L512,155 L490,135 L468,152 Z" fill="#F8FAFC" opacity="0.65" />
            <path d="M785,158 L830,115 L874,158 L850,168 L830,150 L808,166 Z" fill="#F8FAFC" opacity="0.6" />
            <path d="M0,335 L220,260 L460,310 L710,255 L960,305 L1200,265 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}

        {biome === 'biodome' && (
          <>
            <path d="M80,400 A520,340 0 0 1 1120,400" fill="none" stroke={p.accent} strokeWidth="3" strokeOpacity="0.45" />
            <path d="M220,400 A380,265 0 0 1 980,400" fill="none" stroke={p.glow} strokeWidth="1.5" strokeOpacity="0.4" />
            <line x1="600" y1="60" x2="600" y2="400" stroke={p.accent} strokeOpacity="0.22" strokeWidth="1.5" />
            <line x1="280" y1="155" x2="920" y2="155" stroke={p.accent} strokeOpacity="0.2" strokeWidth="1.5" />
            <line x1="160" y1="265" x2="1040" y2="265" stroke={p.accent} strokeOpacity="0.2" strokeWidth="1.5" />
            <path d="M0,310 L260,285 L520,305 L680,305 L940,285 L1200,310 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}

        {biome === 'moor' && (
          <>
            <circle cx="880" cy="110" r="46" fill={p.accent} opacity="0.32" />
            <path d="M0,295 Q220,235 440,275 T900,255 T1200,285 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            <g fill={p.ridgeNear}>
              <rect x="495" y="210" width="22" height="85" rx="2" />
              <rect x="545" y="200" width="24" height="95" rx="2" />
              <rect x="488" y="204" width="88" height="14" rx="2" />
            </g>
            <path d="M0,325 Q300,295 600,320 T1200,310 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}

        {biome === 'savanna' && (
          <>
            <circle cx="600" cy="235" r="78" fill={p.glow} opacity={isNight ? 0.2 : 0.45} />
            <path d="M0,295 L260,268 L520,282 L820,265 L1200,290 L1200,400 L0,400 Z" fill={p.ridgeFar} />
            {/* Iconic flat-top acacia tree silhouettes */}
            <g fill={p.ridgeNear}>
              <rect x="232" y="220" width="12" height="95" />
              <ellipse cx="238" cy="218" rx="64" ry="15" />
              <rect x="920" y="232" width="10" height="85" />
              <ellipse cx="925" cy="230" rx="52" ry="13" />
            </g>
            <path d="M0,325 L1200,315 L1200,400 L0,400 Z" fill={p.ridgeNear} />
          </>
        )}
      </svg>
      {isNight && !isEvent && <div className="absolute inset-0 bg-[#060A14]/42" />}
    </div>
  );
};

export const PhaseBannerVisual: React.FC<PhaseBannerVisualProps> = ({ page }) => {
  const kind = resolveBannerKind(page);
  const theme = getArenaTheme(page.arenaThemeId);
  const isNight = page.kind === 'night';

  const withNightVeil = (src: string, veilClass = 'bg-[#0B1220]/52') => (
    <div className="relative w-full h-full">
      <PhotoBanner src={src} alt={page.title} />
      {isNight && <div className={`absolute inset-0 ${veilClass}`} />}
    </div>
  );

  const renderBackdrop = () => {
    switch (kind) {
      case 'blood_moon':
        return <PhotoBanner src={bloodMoonImg} alt={page.title} />;
      case 'training':
        return <TrainingHallVisual />;
      // Desert biome locations & events
      case 'theme_desert':
        return withNightVeil(desertArenaImg, 'bg-[#0B1220]/55');
      case 'desert_canyon':
        return withNightVeil(desertCanyonImg, 'bg-[#0B1220]/55');
      case 'desert_dunes':
        return withNightVeil(desertDunesImg, 'bg-[#0B1220]/55');
      case 'desert_oasis':
        return withNightVeil(desertOasisImg, 'bg-[#0B1220]/52');
      case 'desert_sandstorm':
        return <PhotoBanner src={desertSandstormImg} alt={page.title} />;
      case 'desert_geyser':
        return <PhotoBanner src={desertGeyserImg} alt={page.title} />;
      case 'desert_scorpions':
        return <PhotoBanner src={desertScorpionsImg} alt={page.title} />;
      case 'desert_solar_flare':
        return <PhotoBanner src={desertSolarFlareImg} alt={page.title} />;
      case 'desert_sinkhole':
        return <PhotoBanner src={desertSinkholeImg} alt={page.title} />;
      case 'desert_mirage_oasis':
        return <MirageOasisPoisonVisual />;
      case 'desert_glass_lightning':
        return <PhotoBanner src={desertGlassLightningImg} alt={page.title} />;
      case 'desert_sandworms':
        return <PhotoBanner src={desertSandwormsImg} alt={page.title} />;
      case 'desert_canyon_collapse':
        return <CanyonCollapseVisual />;
      // Tundra biome locations & events
      case 'theme_tundra':
        return withNightVeil(tundraArenaImg, 'bg-[#071324]/50');
      case 'tundra_taiga':
        return withNightVeil(tundraTaigaImg, 'bg-[#071324]/50');
      case 'tundra_glacier':
        return withNightVeil(tundraGlacierImg, 'bg-[#071324]/48');
      case 'tundra_ice_crack':
        return withNightVeil(tundraIceCrackImg, 'bg-[#071324]/45');
      case 'tundra_avalanche':
        return <PhotoBanner src={tundraAvalancheImg} alt={page.title} />;
      case 'tundra_cryo_mist':
        return <PhotoBanner src={tundraCryoImg} alt={page.title} />;
      case 'tundra_blizzard':
        return <PhotoBanner src={tundraBlizzardImg} alt={page.title} />;
      case 'tundra_crevasse':
        return <PhotoBanner src={tundraCrevasseImg} alt={page.title} />;
      case 'tundra_aurora_blackout':
        return <PhotoBanner src={tundraAuroraBlackoutImg} alt={page.title} />;
      case 'tundra_cryo_geyser':
        return <CryoGeyserVisual />;
      case 'tundra_frost_stalkers':
        return <FrostStalkersVisual />;
      // Jungle biome locations & events
      case 'theme_jungle':
        return withNightVeil(jungleArenaImg, 'bg-[#071512]/55');
      case 'jungle_canopy':
        return withNightVeil(jungleCanopyImg, 'bg-[#071512]/55');
      case 'jungle_marsh':
        return withNightVeil(jungleMarshImg, 'bg-[#071512]/55');
      case 'jungle_river':
        return withNightVeil(jungleRiverImg, 'bg-[#071512]/55');
      case 'jungle_monsoon':
        return <PhotoBanner src={jungleMonsoonImg} alt={page.title} />;
      case 'jungle_spores':
        return <PhotoBanner src={jungleSporesImg} alt={page.title} />;
      case 'jungle_vines':
        return <PhotoBanner src={jungleVinesImg} alt={page.title} />;
      case 'jungle_wildfire':
        return <PhotoBanner src={jungleWildfireImg} alt={page.title} />;
      case 'jungle_piranha_flood':
        return <PhotoBanner src={junglePiranhaFloodImg} alt={page.title} />;
      case 'jungle_army_ants':
        return <ArmyAntSwarmVisual />;
      case 'jungle_apex_panthers':
        return <ApexPanthersVisual />;
      // Ruins biome locations & events
      case 'theme_ruins':
        return withNightVeil(ruinsArenaImg, 'bg-[#0C1118]/55');
      case 'ruins_towers':
        return withNightVeil(ruinsTowersImg, 'bg-[#0C1118]/55');
      case 'ruins_reservoir':
        return withNightVeil(ruinsReservoirImg, 'bg-[#0C1118]/55');
      case 'ruins_collapse':
        return withNightVeil(ruinsCollapseImg, 'bg-[#0C1118]/48');
      case 'ruins_chlorine':
        return <PhotoBanner src={ruinsChlorineImg} alt={page.title} />;
      case 'ruins_arc_storm':
        return <PhotoBanner src={ruinsArcStormImg} alt={page.title} />;
      case 'ruins_demolition':
        return <PhotoBanner src={ruinsDemolitionImg} alt={page.title} />;
      case 'ruins_peacekeeper_drones':
        return <PhotoBanner src={ruinsPeacekeeperDronesImg} alt={page.title} />;
      case 'ruins_glass_downdraft':
        return <PhotoBanner src={ruinsGlassDowndraftImg} alt={page.title} />;
      case 'ruins_steel_hounds':
        return <SteelHoundsVisual />;
      // Classic Temperate Arena (preserved)
      case 'cornucopia_day':
        return <PhotoBanner src={cornucopiaHeroImg} alt={page.title} />;
      case 'cornucopia_night':
        return <PhotoBanner src={cornucopiaNightImg} alt={page.title} />;
      case 'forest_day':
        return <PhotoBanner src={forestImg} alt={page.title} />;
      case 'forest_night':
        return <PhotoBanner src={forestNightImg} alt={page.title} />;
      case 'field_day':
        return <PhotoBanner src={fieldImg} alt={page.title} />;
      case 'field_night':
        return <PhotoBanner src={fieldNightImg} alt={page.title} />;
      case 'lake_day':
        return <PhotoBanner src={lakeImg} alt={page.title} />;
      case 'lake_night':
        return <PhotoBanner src={lakeNightImg} alt={page.title} />;
      case 'fire_storm':
        return <PhotoBanner src={fireStormImg} alt={page.title} />;
      case 'monkey_mutts':
        return <PhotoBanner src={monkeyMuttsImg} alt={page.title} />;
      case 'tidal_wave':
        return <PhotoBanner src={tidalWaveImg} alt={page.title} />;
      case 'tornado':
        return <PhotoBanner src={tornadoImg} alt={page.title} />;
      case 'mutts':
        return <PhotoBanner src={muttsUnleashedImg} alt={page.title} />;
      case 'lizard_mutts':
        return <PhotoBanner src={lizardMuttsImg} alt={page.title} />;
      case 'acidic_fog':
        return <AcidicFogVisual />;
      case 'dust_storm':
        return <DustStormVisual />;
      case 'dome':
        return <ShrinkingDomeVisual />;
      case 'flood':
        return <FloodedArenaVisual />;
      case 'birds':
        return <BirdSwarmVisual />;
      case 'blizzard':
        return <BlizzardVisual />;
      case 'fallen':
        return <FallenMemorialVisual />;
      // 8 New Arena Biomes (Panoramic Layered Atmospheric Art)
      case 'theme_volcano':
      case 'volcano_basalt':
      case 'volcano_ash_flats':
      case 'volcano_springs':
      case 'volcano_pyroclastic':
      case 'volcano_sulfur_gas':
      case 'volcano_lava_fissure':
        return <NewBiomeAtmosphericVisual biome="volcano" variant={kind} isNight={isNight} />;
      case 'theme_archipelago':
      case 'archipelago_mangrove':
      case 'archipelago_sandbars':
      case 'archipelago_lagoon':
      case 'archipelago_lightning':
      case 'archipelago_blood_rain':
      case 'archipelago_tidal':
        return <NewBiomeAtmosphericVisual biome="archipelago" variant={kind} isNight={isNight} />;
      case 'theme_bayou':
      case 'bayou_cypress':
      case 'bayou_marsh':
      case 'bayou_blackwater':
      case 'bayou_bog_gas':
      case 'bayou_leech_flood':
        return <NewBiomeAtmosphericVisual biome="bayou" variant={kind} isNight={isNight} />;
      case 'theme_cavern':
      case 'cavern_labyrinth':
      case 'cavern_fungus':
      case 'cavern_river':
      case 'cavern_cave_in':
      case 'cavern_spores':
        return <NewBiomeAtmosphericVisual biome="cavern" variant={kind} isNight={isNight} />;
      case 'theme_alpine':
      case 'alpine_cliffside':
      case 'alpine_ridge':
      case 'alpine_tarn':
      case 'alpine_rockslide':
      case 'alpine_whiteout':
      case 'alpine_lightning':
        return <NewBiomeAtmosphericVisual biome="alpine" variant={kind} isNight={isNight} />;
      case 'theme_biodome':
      case 'biodome_kelp':
      case 'biodome_walkway':
      case 'biodome_trench':
      case 'biodome_breach':
      case 'biodome_arc':
        return <NewBiomeAtmosphericVisual biome="biodome" variant={kind} isNight={isNight} />;
      case 'theme_moor':
      case 'moor_deadwood':
      case 'moor_barrows':
      case 'moor_tarn':
      case 'moor_brambles':
      case 'moor_fog':
        return <NewBiomeAtmosphericVisual biome="moor" variant={kind} isNight={isNight} />;
      case 'theme_savanna':
      case 'savanna_acacia':
      case 'savanna_plains':
      case 'savanna_watering_hole':
      case 'savanna_brushfire':
      case 'savanna_drought':
      case 'savanna_stampede':
        return <NewBiomeAtmosphericVisual biome="savanna" variant={kind} isNight={isNight} />;
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {renderBackdrop()}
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
      />
    </div>
  );
};
