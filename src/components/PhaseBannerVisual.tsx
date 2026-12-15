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
import desertArenaImg from '../assets/images/theme_desert_arena_1797306362159.jpg';
import desertOasisImg from '../assets/images/desert_oasis_biome_1797312338323.jpg';
import desertSandstormImg from '../assets/images/desert_sandstorm_event_1797312340527.jpg';
import tundraArenaImg from '../assets/images/theme_tundra_arena_1797306361496.jpg';
import tundraAvalancheImg from '../assets/images/tundra_avalanche_event_1797312342020.jpg';
import jungleArenaImg from '../assets/images/theme_jungle_arena_1797306362264.jpg';
import jungleCanopyImg from '../assets/images/jungle_canopy_biome_1797312341348.jpg';
import jungleMonsoonImg from '../assets/images/jungle_monsoon_event_1797312341888.jpg';
import ruinsArenaImg from '../assets/images/theme_ruins_arena_1797306364266.jpg';
import ruinsCollapseImg from '../assets/images/ruins_collapse_event_1797312341695.jpg';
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
  | 'desert_oasis'
  | 'desert_canyon'
  | 'desert_sandstorm'
  | 'desert_geyser'
  | 'desert_scorpions'
  | 'theme_tundra'
  | 'tundra_avalanche'
  | 'tundra_cryo_mist'
  | 'tundra_ice_shelf'
  | 'theme_jungle'
  | 'jungle_canopy'
  | 'jungle_monsoon'
  | 'jungle_spores'
  | 'theme_ruins'
  | 'ruins_collapse'
  | 'ruins_chlorine';

function resolveBannerKind(page: SimulationPage): BannerKind {
  if (page.kind === 'training') return 'training';
  if (page.activeWeather?.isBloodMoon && page.kind === 'night') return 'blood_moon';
  if (page.kind === 'fallen') return 'fallen';

  const eventKey = (page.activeWeather?.hazardEventId ?? '').toLowerCase();
  const titleLower = page.title.toLowerCase();

  if (page.kind === 'event') {
    if (titleLower.includes('cornucopia restock') || titleLower.includes('the feast')) {
      const themeId = page.arenaThemeId ?? 'classic';
      if (themeId === 'desert') return 'theme_desert';
      if (themeId === 'tundra') return 'theme_tundra';
      if (themeId === 'jungle') return 'theme_jungle';
      if (themeId === 'ruins') return 'theme_ruins';
      return 'cornucopia_day';
    }
    if (eventKey.includes('sandstorm') || titleLower.includes('sandstorm') || titleLower.includes('haboob')) {
      return 'desert_sandstorm';
    }
    if (eventKey.includes('geyser') || titleLower.includes('geyser')) return 'desert_geyser';
    if (eventKey.includes('scorpion') || titleLower.includes('scorpion')) return 'desert_scorpions';
    if (eventKey.includes('avalanche') || titleLower.includes('avalanche')) return 'tundra_avalanche';
    if (eventKey.includes('cryo') || titleLower.includes('cryo')) return 'tundra_cryo_mist';
    if (eventKey.includes('ice_shelf') || titleLower.includes('ice shelf')) return 'tundra_ice_shelf';
    if (eventKey.includes('monsoon') || titleLower.includes('monsoon')) return 'jungle_monsoon';
    if (eventKey.includes('spore') || titleLower.includes('spore')) return 'jungle_spores';
    if (eventKey.includes('collapse') || titleLower.includes('collapse') || titleLower.includes('rubble')) {
      return 'ruins_collapse';
    }
    if (eventKey.includes('chlorine') || titleLower.includes('chlorine') || titleLower.includes('gas')) {
      return 'ruins_chlorine';
    }
    if (eventKey.includes('fire') || titleLower.includes('fire') || titleLower.includes('solar')) return 'fire_storm';
    if (eventKey.includes('monkey') || eventKey.includes('mutt') || titleLower.includes('mutt') || titleLower.includes('panther') || titleLower.includes('hound')) {
      return 'monkey_mutts';
    }
    if (eventKey.includes('acid') || titleLower.includes('acid')) return 'acidic_fog';
    if (eventKey.includes('tidal') || titleLower.includes('tidal') || titleLower.includes('surge') || titleLower.includes('flood')) {
      return 'tidal_wave';
    }
    if (eventKey.includes('dust') || titleLower.includes('dust')) return 'dust_storm';
    if (eventKey.includes('tornado') || titleLower.includes('tornado') || titleLower.includes('cyclone') || titleLower.includes('vortex')) {
      return 'tornado';
    }
    if (eventKey.includes('blizzard') || titleLower.includes('blizzard') || titleLower.includes('whiteout')) {
      return 'blizzard';
    }
  }

  if (page.kind === 'final_event') {
    if (eventKey.includes('lizard') || titleLower.includes('lizard')) return 'lizard_mutts';
    if (eventKey.includes('mutt') || titleLower.includes('mutt') || titleLower.includes('hound') || titleLower.includes('stalker')) {
      return 'mutts';
    }
    if (eventKey.includes('dome') || eventKey.includes('emp') || titleLower.includes('dome') || titleLower.includes('grid') || titleLower.includes('emp')) {
      return 'dome';
    }
    if (eventKey.includes('flood') || eventKey.includes('monsoon') || titleLower.includes('flood') || titleLower.includes('river')) {
      return 'flood';
    }
    if (eventKey.includes('bird') || eventKey.includes('vulture') || titleLower.includes('bird') || titleLower.includes('vulture') || titleLower.includes('swarm')) {
      return 'birds';
    }
    if (eventKey.includes('blizzard') || eventKey.includes('whiteout') || titleLower.includes('blizzard') || titleLower.includes('whiteout')) {
      return 'blizzard';
    }
    if (eventKey.includes('sandstorm') || titleLower.includes('sandstorm')) return 'desert_sandstorm';
    if (eventKey.includes('collapse') || titleLower.includes('collapse')) return 'ruins_collapse';
  }

  // Non-classic Arena Theme region-aware backdrops for Bloodbath / Day / Night
  const themeId = page.arenaThemeId ?? 'classic';
  const loc = page.bannerLocation ?? (page.kind === 'night' ? 'lake' : 'forest');
  if (themeId === 'desert') {
    if (loc === 'lake') return 'desert_oasis';
    if (loc === 'forest') return 'desert_canyon';
    return 'theme_desert';
  }
  if (themeId === 'tundra') {
    if (loc === 'lake') return 'tundra_ice_shelf';
    return 'theme_tundra';
  }
  if (themeId === 'jungle') {
    if (loc === 'forest') return 'jungle_canopy';
    return 'theme_jungle';
  }
  if (themeId === 'ruins') {
    if (loc === 'field') return 'ruins_collapse';
    return 'theme_ruins';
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
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#1B2430] to-[#0F1419]" />
    );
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

const DesertCanyonVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="canyonSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2B160D" />
        <stop offset="52%" stopColor="#7C2D12" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#canyonSky)" />
    <circle cx="880" cy="108" r="46" fill="#FDE68A" opacity="0.78" />
    <path d="M0,210 L180,140 L310,140 L390,235 L540,245 L680,130 L850,130 L960,215 L1200,165 L1200,400 L0,400 Z" fill="#451A03" />
    <path d="M0,265 L260,225 L490,295 L790,230 L1050,275 L1200,240 L1200,400 L0,400 Z" fill="#291005" />
  </svg>
);

const DesertGeyserVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="geyserSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1C1917" />
        <stop offset="60%" stopColor="#451A03" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
      <filter id="steamBlur"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    <rect width="1200" height="400" fill="url(#geyserSky)" />
    <g filter="url(#steamBlur)">
      <ellipse cx="600" cy="180" rx="180" ry="150" fill="#E0F2FE" opacity="0.42" />
      <ellipse cx="600" cy="270" rx="340" ry="65" fill="#38BDF8" opacity="0.34" />
    </g>
    <path d="M555,340 Q585,150 600,35 Q615,150 645,340 Z" fill="#F0F9FF" opacity="0.72" />
    <path d="M0,310 L260,285 L520,320 L680,320 L920,280 L1200,305 L1200,400 L0,400 Z" fill="#1C120B" />
  </svg>
);

const DesertScorpionsVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="scorpSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1A0905" />
        <stop offset="55%" stopColor="#7C2D12" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#scorpSky)" />
    <path d="M0,255 Q300,200 620,245 T1200,220 L1200,400 L0,400 Z" fill="#2A1107" />
    <path d="M0,315 Q380,275 760,315 T1200,295 L1200,400 L0,400 Z" fill="#140804" />
    {/* Glowing amber eyes of desert stalkers */}
    <g fill="#FBBF24" opacity="0.9">
      <circle cx="290" cy="310" r="3" /><circle cx="302" cy="310" r="3" />
      <circle cx="560" cy="285" r="3.2" /><circle cx="574" cy="285" r="3.2" />
      <circle cx="845" cy="308" r="3" /><circle cx="858" cy="308" r="3" />
    </g>
  </svg>
);

const TundraCryoVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="cryoSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#071324" />
        <stop offset="55%" stopColor="#0C2D48" />
        <stop offset="100%" stopColor="#1E3A5F" />
      </linearGradient>
      <filter id="cryoBlur"><feGaussianBlur stdDeviation="20" /></filter>
    </defs>
    <rect width="1200" height="400" fill="url(#cryoSky)" />
    <path d="M0,260 L190,150 L380,235 L600,130 L820,220 L1020,145 L1200,235 L1200,400 L0,400 Z" fill="#0F172A" />
    <g filter="url(#cryoBlur)">
      <ellipse cx="320" cy="270" rx="340" ry="65" fill="#7DD3FC" opacity="0.34" />
      <ellipse cx="860" cy="255" rx="360" ry="70" fill="#BAE6FD" opacity="0.3" />
    </g>
  </svg>
);

const TundraIceShelfVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="iceSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#081629" />
        <stop offset="55%" stopColor="#164E63" />
        <stop offset="100%" stopColor="#0C4A6E" />
      </linearGradient>
    </defs>
    <rect width="1200" height="400" fill="url(#iceSky)" />
    <polygon points="0,245 380,235 450,260 0,290" fill="#BAE6FD" opacity="0.82" />
    <polygon points="520,250 1200,230 1200,285 570,275" fill="#E0F2FE" opacity="0.78" />
    <path d="M0,285 L1200,275 L1200,400 L0,400 Z" fill="#082F49" />
    <polyline points="440,255 485,295 460,340 520,395" fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0.8" />
  </svg>
);

const JungleSporesVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="sporeBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#051B14" />
        <stop offset="55%" stopColor="#143A26" />
        <stop offset="100%" stopColor="#1E3A1E" />
      </linearGradient>
      <filter id="sporeGlow"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    <rect width="1200" height="400" fill="url(#sporeBg)" />
    <g filter="url(#sporeGlow)">
      <ellipse cx="290" cy="240" rx="280" ry="85" fill="#84CC16" opacity="0.34" />
      <ellipse cx="780" cy="215" rx="310" ry="95" fill="#A3E635" opacity="0.28" />
    </g>
    <path d="M0,320 Q280,260 600,310 T1200,280 L1200,400 L0,400 Z" fill="#071A12" />
  </svg>
);

const RuinsChlorineVisual: React.FC = () => (
  <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="chlBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#111827" />
        <stop offset="60%" stopColor="#1F2937" />
        <stop offset="100%" stopColor="#365314" />
      </linearGradient>
      <filter id="chlBlur"><feGaussianBlur stdDeviation="18" /></filter>
    </defs>
    <rect width="1200" height="400" fill="url(#chlBg)" />
    {/* Ruined city towers silhouette */}
    <path d="M40,400 L40,120 L140,120 L140,210 L220,210 L220,85 L340,115 L340,260 L820,260 L820,105 L950,95 L950,220 L1060,150 L1160,150 L1160,400 Z" fill="#0B0F17" />
    <g filter="url(#chlBlur)">
      <ellipse cx="560" cy="300" rx="520" ry="75" fill="#84CC16" opacity="0.38" />
    </g>
  </svg>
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

export const PhaseBannerVisual: React.FC<PhaseBannerVisualProps> = ({ page }) => {
  const kind = resolveBannerKind(page);
  const theme = getArenaTheme(page.arenaThemeId);
  const isNight = page.kind === 'night';

  const renderBackdrop = () => {
    switch (kind) {
      case 'blood_moon':
        return <PhotoBanner src={bloodMoonImg} alt={page.title} />;
      case 'training':
        return <TrainingHallVisual />;
      case 'theme_desert':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={desertArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#0B1220]/55" />}
          </div>
        );
      case 'desert_oasis':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={desertOasisImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#0B1220]/55" />}
          </div>
        );
      case 'desert_canyon':
        return (
          <div className="relative w-full h-full">
            <DesertCanyonVisual />
            {isNight && <div className="absolute inset-0 bg-[#0B1220]/50" />}
          </div>
        );
      case 'desert_sandstorm':
        return <PhotoBanner src={desertSandstormImg} alt={page.title} />;
      case 'desert_geyser':
        return <DesertGeyserVisual />;
      case 'desert_scorpions':
        return <DesertScorpionsVisual />;
      case 'theme_tundra':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={tundraArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#071324]/50" />}
          </div>
        );
      case 'tundra_avalanche':
        return <PhotoBanner src={tundraAvalancheImg} alt={page.title} />;
      case 'tundra_cryo_mist':
        return <TundraCryoVisual />;
      case 'tundra_ice_shelf':
        return (
          <div className="relative w-full h-full">
            <TundraIceShelfVisual />
            {isNight && <div className="absolute inset-0 bg-[#071324]/45" />}
          </div>
        );
      case 'theme_jungle':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={jungleArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#071512]/55" />}
          </div>
        );
      case 'jungle_canopy':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={jungleCanopyImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#071512]/55" />}
          </div>
        );
      case 'jungle_monsoon':
        return <PhotoBanner src={jungleMonsoonImg} alt={page.title} />;
      case 'jungle_spores':
        return <JungleSporesVisual />;
      case 'theme_ruins':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={ruinsArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#0C1118]/55" />}
          </div>
        );
      case 'ruins_collapse':
        return <PhotoBanner src={ruinsCollapseImg} alt={page.title} />;
      case 'ruins_chlorine':
        return <RuinsChlorineVisual />;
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
      <WeatherOverlay activeWeather={page.activeWeather} variant="banner" />
    </div>
  );
};
