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
import tundraArenaImg from '../assets/images/theme_tundra_arena_1797306361496.jpg';
import jungleArenaImg from '../assets/images/theme_jungle_arena_1797306362264.jpg';
import ruinsArenaImg from '../assets/images/theme_ruins_arena_1797306364266.jpg';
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
  | 'theme_tundra'
  | 'theme_jungle'
  | 'theme_ruins';

function resolveBannerKind(page: SimulationPage): BannerKind {
  if (page.kind === 'training') return 'training';
  if (page.activeWeather?.isBloodMoon && page.kind === 'night') return 'blood_moon';
  if (page.kind === 'fallen') return 'fallen';

  if (page.kind === 'event') {
    if (page.title.includes('Cornucopia Restock') || page.title.includes('The Feast')) {
      return 'cornucopia_day';
    }
    if (page.title.includes('Fire Storm')) return 'fire_storm';
    if (page.title.includes('Monkey Mutt')) return 'monkey_mutts';
    if (page.title.includes('Acidic Fog')) return 'acidic_fog';
    if (page.title.includes('Tidal Wave')) return 'tidal_wave';
    if (page.title.includes('Dust Storm')) return 'dust_storm';
    if (page.title.includes('Tornado')) return 'tornado';
  }

  if (page.kind === 'final_event') {
    if (page.title.includes('Lizard Mutts')) return 'lizard_mutts';
    if (page.title.includes('Mutts Unleashed')) return 'mutts';
    if (page.title.includes('Shrinking Barrier Dome')) return 'dome';
    if (page.title.includes('Flooded Arena')) return 'flood';
    if (page.title.includes('Carnivorous Bird Swarm')) return 'birds';
    if (page.title.includes('Sudden Blizzard')) return 'blizzard';
  }

  // Non-classic Arena Theme custom backdrop for Bloodbath / Day / Night
  const themeId = page.arenaThemeId ?? 'classic';
  if (themeId === 'desert') return 'theme_desert';
  if (themeId === 'tundra') return 'theme_tundra';
  if (themeId === 'jungle') return 'theme_jungle';
  if (themeId === 'ruins') return 'theme_ruins';

  if (page.kind === 'bloodbath') return 'cornucopia_day';
  if (page.kind === 'day') {
    const loc = page.bannerLocation ?? 'forest';
    if (loc === 'cornucopia') return 'cornucopia_day';
    if (loc === 'field') return 'field_day';
    if (loc === 'lake') return 'lake_day';
    return 'forest_day';
  }
  if (page.kind === 'night') {
    const loc = page.bannerLocation ?? 'lake';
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
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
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
      <filter id="fogBlur">
        <feGaussianBlur stdDeviation="18" />
      </filter>
    </defs>
    <rect width="1200" height="400" fill="url(#acidSky)" />
    <rect width="1200" height="400" fill="url(#acidGlow)" />

    {/* Distant ridges */}
    <path
      d="M0,210 L140,145 L290,185 L470,120 L650,175 L840,130 L1020,170 L1200,140 L1200,260 L0,260 Z"
      fill="#0D191B"
      opacity="0.9"
    />

    {/* Dark corrosive lake */}
    <rect x="0" y="245" width="1200" height="155" fill="url(#acidWater)" />
    <ellipse cx="640" cy="275" rx="460" ry="26" fill="#84CC16" opacity="0.16" filter="url(#fogBlur)" />

    {/* Glowing fog plumes */}
    <g filter="url(#fogBlur)">
      <ellipse cx="220" cy="245" rx="280" ry="52" fill="#65A30D" opacity="0.42" />
      <ellipse cx="640" cy="230" rx="340" ry="58" fill="#84CC16" opacity="0.34" />
      <ellipse cx="990" cy="255" rx="290" ry="48" fill="#4ADE80" opacity="0.28" />
      <ellipse cx="430" cy="285" rx="360" ry="42" fill="#A3E635" opacity="0.22" />
    </g>

    {/* Shoreline dead pines silhouettes */}
    <g fill="#080E10">
      <polygon points="75,260 95,120 115,260" />
      <polygon points="125,265 142,155 158,265" />
      <polygon points="1030,262 1052,115 1072,262" />
      <polygon points="1095,268 1114,150 1134,268" />
      <path d="M0,255 Q190,235 340,260 L0,275 Z" />
      <path d="M880,262 Q1040,235 1200,252 L1200,275 L880,275 Z" />
    </g>

    {/* Rising corrosive droplets */}
    <g fill="#BEF264" opacity="0.55">
      <circle cx="195" cy="210" r="2.2" />
      <circle cx="320" cy="185" r="1.8" />
      <circle cx="485" cy="205" r="2.5" />
      <circle cx="670" cy="175" r="2" />
      <circle cx="810" cy="198" r="2.6" />
      <circle cx="945" cy="182" r="1.7" />
    </g>
  </svg>
);

const DustStormVisual: React.FC = () => (
  <div className="relative w-full h-full">
    <PhotoBanner src={fieldImg} alt="Dust Storm sweeping across the fields" />
    <svg
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dustWall" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#92400E" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#B45309" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#1C1917" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id="dustSun" cx="76%" cy="28%" r="22%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.7" />
          <stop offset="45%" stopColor="#D97706" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#78350F" stopOpacity="0" />
        </radialGradient>
        <filter id="dustBlur">
          <feGaussianBlur stdDeviation="20" />
        </filter>
      </defs>
      <rect width="1200" height="400" fill="url(#dustWall)" />
      <rect width="1200" height="400" fill="url(#dustSun)" />

      {/* Billowing haboob dust clouds */}
      <g filter="url(#dustBlur)">
        <ellipse cx="180" cy="200" rx="340" ry="180" fill="#D97706" opacity="0.55" />
        <ellipse cx="490" cy="245" rx="360" ry="145" fill="#92400E" opacity="0.6" />
        <ellipse cx="860" cy="280" rx="380" ry="110" fill="#B45309" opacity="0.45" />
      </g>

      {/* Windblown grit streaks */}
      <g stroke="#FCD34D" strokeOpacity="0.35" strokeLinecap="round">
        <line x1="40" y1="110" x2="420" y2="92" strokeWidth="2" />
        <line x1="180" y1="170" x2="720" y2="145" strokeWidth="1.5" />
        <line x1="90" y1="245" x2="640" y2="218" strokeWidth="2.5" />
        <line x1="440" y1="205" x2="1080" y2="178" strokeWidth="1.8" />
        <line x1="310" y1="295" x2="960" y2="270" strokeWidth="2" />
      </g>
    </svg>
  </div>
);

const ShrinkingDomeVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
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

    {/* Distant terrain silhouettes */}
    <path
      d="M0,290 L180,230 L340,265 L520,250 L680,255 L860,220 L1050,260 L1200,235 L1200,400 L0,400 Z"
      fill="#0B111A"
    />

    {/* Golden Cornucopia silhouette in center */}
    <path
      d="M555,305 L610,248 L645,260 L618,288 L642,305 Z"
      fill="#D4AF37"
      opacity="0.85"
    />

    {/* Collapsing Electric Forcefield Dome Arcs */}
    <ellipse
      cx="600"
      cy="345"
      rx="520"
      ry="295"
      fill="url(#domeField)"
      stroke="#38BDF8"
      strokeWidth="3"
      strokeOpacity="0.85"
    />
    <ellipse
      cx="600"
      cy="345"
      rx="430"
      ry="245"
      fill="none"
      stroke="#7DD3FC"
      strokeWidth="1.5"
      strokeDasharray="14 10"
      strokeOpacity="0.65"
    />
    <ellipse
      cx="600"
      cy="345"
      rx="335"
      ry="190"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="1"
      strokeOpacity="0.4"
    />

    {/* Hexagonal energy grid facets on the outer dome */}
    <g stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.45" fill="none">
      <polygon points="170,210 205,190 240,210 240,250 205,270 170,250" />
      <polygon points="240,210 275,190 310,210 310,250 275,270 240,250" />
      <polygon points="205,150 240,130 275,150 275,190 240,210 205,190" />
      <polygon points="960,210 995,190 1030,210 1030,250 995,270 960,250" />
      <polygon points="890,210 925,190 960,210 960,250 925,270 890,250" />
      <polygon points="925,150 960,130 995,150 995,190 960,210 925,190" />
      <polygon points="565,75 600,55 635,75 635,115 600,135 565,115" />
    </g>

    {/* Energy arc sparks */}
    <g fill="#E0F2FE" opacity="0.85">
      <circle cx="205" cy="190" r="3" />
      <circle cx="995" cy="190" r="3" />
      <circle cx="600" cy="55" r="3.5" />
      <circle cx="385" cy="108" r="2.5" />
      <circle cx="815" cy="108" r="2.5" />
    </g>
  </svg>
);

const FloodedArenaVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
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

    {/* Distant storm horizon */}
    <path
      d="M0,190 L160,155 L320,185 L520,145 L720,175 L940,140 L1200,180 L1200,220 L0,220 Z"
      fill="#0A1A26"
    />

    {/* Golden Cornucopia high ground above floodwaters */}
    <path
      d="M540,215 L608,132 L660,152 L620,192 L675,215 Z"
      fill="#D4AF37"
      opacity="0.9"
    />

    {/* Rising floodwaters */}
    <path
      d="M0,210 Q150,195 300,212 T600,208 T900,214 T1200,204 L1200,400 L0,400 Z"
      fill="url(#floodWater)"
    />
    <path
      d="M0,248 Q180,232 360,250 T720,246 T1080,252 L1200,245 L1200,400 L0,400 Z"
      fill="#07222F"
      opacity="0.85"
    />

    {/* Wave crest highlights */}
    <g fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="2">
      <path d="M0,210 Q150,195 300,212 T600,208 T900,214 T1200,204" />
      <path d="M40,250 Q210,234 380,252 T740,248 T1120,252" />
    </g>

    {/* Swarming carnivorous fish silhouettes beneath the waves */}
    <g fill="#030D12">
      <path d="M230,295 Q275,275 315,295 L340,280 L335,310 L315,295 Q275,315 230,295 Z" />
      <path d="M440,325 Q490,302 535,325 L562,308 L556,342 L535,325 Q490,348 440,325 Z" />
      <path d="M760,285 Q805,268 845,285 L868,272 L864,298 L845,285 Q805,302 760,285 Z" />
      <path d="M910,335 Q965,310 1015,335 L1045,318 L1038,352 L1015,335 Q965,360 910,335 Z" />
    </g>
    {/* Glowing predator eyes */}
    <g fill="#F59E0B" opacity="0.9">
      <circle cx="246" cy="292" r="2.3" />
      <circle cx="458" cy="322" r="2.5" />
      <circle cx="776" cy="282" r="2.2" />
      <circle cx="928" cy="332" r="2.6" />
    </g>
  </svg>
);

const BirdSwarmVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="birdSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1A0B12" />
        <stop offset="52%" stopColor="#451A1D" />
        <stop offset="100%" stopColor="#141820" />
      </linearGradient>
      <radialGradient id="birdVortexGlow" cx="62%" cy="42%" r="42%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.52" />
        <stop offset="50%" stopColor="#DC2626" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#1A0B12" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="1200" height="400" fill="url(#birdSky)" />
    <rect width="1200" height="400" fill="url(#birdVortexGlow)" />

    {/* Arena silhouette ridges & Cornucopia */}
    <path
      d="M0,310 L210,255 L420,288 L595,272 L780,285 L990,248 L1200,290 L1200,400 L0,400 Z"
      fill="#0B0E14"
    />
    <path d="M565,282 L610,235 L640,248 L615,270 L642,284 Z" fill="#D4AF37" opacity="0.75" />

    {/* Swirling swarm of sharp-winged silhouette birds */}
    <g fill="#090A0F">
      {[
        [180, 120, 1.3, -12],
        [240, 85, 0.9, 8],
        [310, 145, 1.1, -6],
        [390, 95, 1.4, 15],
        [465, 155, 0.85, -18],
        [520, 75, 1.25, 10],
        [590, 125, 1.5, -8],
        [650, 80, 1.15, 12],
        [720, 140, 1.6, -15],
        [790, 95, 1.05, 6],
        [850, 165, 1.35, -10],
        [930, 110, 1.2, 14],
        [1020, 145, 0.95, -5],
        [285, 205, 1.0, 9],
        [445, 210, 1.3, -14],
        [685, 195, 1.45, 11],
        [880, 220, 1.1, -9],
      ].map(([x, y, s, rot], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
          d="M-24,4 Q-10,-14 0,-3 Q10,-14 24,4 Q10,-4 0,3 Q-10,-4 -24,4 Z"
        />
      ))}
    </g>
  </svg>
);

const BlizzardVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="blizzSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="55%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <radialGradient id="heatField" cx="55%" cy="70%" r="28%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
        <stop offset="45%" stopColor="#D4AF37" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
      <filter id="snowBlur">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>

    <rect width="1200" height="400" fill="url(#blizzSky)" />
    <rect width="1200" height="400" fill="url(#heatField)" />

    {/* Snow-covered jagged peaks */}
    <path
      d="M0,260 L150,175 L290,235 L460,160 L640,245 L820,165 L1010,230 L1200,170 L1200,400 L0,400 Z"
      fill="#1E293B"
    />
    <path
      d="M0,305 L240,265 L490,290 L760,268 L1040,295 L1200,260 L1200,400 L0,400 Z"
      fill="#CBD5E1"
      opacity="0.18"
    />

    {/* Golden Cornucopia heat-field beacon */}
    <path d="M620,275 L665,222 L695,236 L670,258 L698,276 Z" fill="#D4AF37" opacity="0.9" />

    {/* Sweeping whiteout snow squalls */}
    <g filter="url(#snowBlur)" fill="#F8FAFC">
      <ellipse cx="260" cy="175" rx="340" ry="65" opacity="0.16" />
      <ellipse cx="890" cy="145" rx="310" ry="58" opacity="0.14" />
    </g>

    {/* Diagonal driving snow streaks */}
    <g stroke="#E2E8F0" strokeLinecap="round" strokeOpacity="0.45">
      <line x1="80" y1="30" x2="220" y2="140" strokeWidth="1.6" />
      <line x1="250" y1="60" x2="430" y2="210" strokeWidth="2" />
      <line x1="490" y1="20" x2="680" y2="170" strokeWidth="1.4" />
      <line x1="740" y1="50" x2="960" y2="230" strokeWidth="2.2" />
      <line x1="920" y1="15" x2="1140" y2="195" strokeWidth="1.7" />
      <line x1="120" y1="180" x2="340" y2="355" strokeWidth="2" />
      <line x1="560" y1="190" x2="770" y2="360" strokeWidth="1.5" />
    </g>
  </svg>
);

const FallenMemorialVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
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

    {/* Memorial light beams rising from arena horizon */}
    <polygon points="280,310 340,310 410,0 210,0" fill="url(#fallenBeam)" />
    <polygon points="840,310 900,310 980,0 760,0" fill="url(#fallenBeam)" />

    {/* Distant starlight */}
    <g fill="#E2E8F0" opacity="0.65">
      <circle cx="140" cy="65" r="1.4" />
      <circle cx="380" cy="48" r="1.1" />
      <circle cx="515" cy="92" r="1.6" />
      <circle cx="645" cy="38" r="1.3" />
      <circle cx="790" cy="78" r="1.2" />
      <circle cx="1040" cy="54" r="1.5" />
    </g>

    {/* Quiet arena mountain silhouettes */}
    <path
      d="M0,295 L220,235 L430,270 L615,245 L825,275 L1030,232 L1200,268 L1200,400 L0,400 Z"
      fill="#0A0F16"
    />
  </svg>
);

const TrainingHallVisual: React.FC = () => (
  <svg
    viewBox="0 0 1200 400"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full"
    aria-hidden="true"
  >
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
      case 'theme_tundra':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={tundraArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#071324]/50" />}
          </div>
        );
      case 'theme_jungle':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={jungleArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#071512]/55" />}
          </div>
        );
      case 'theme_ruins':
        return (
          <div className="relative w-full h-full">
            <PhotoBanner src={ruinsArenaImg} alt={page.title} />
            {isNight && <div className="absolute inset-0 bg-[#0C1118]/55" />}
          </div>
        );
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
