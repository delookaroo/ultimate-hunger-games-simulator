import React, { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  CloudFog,
  CloudLightning,
  CloudRain,
  Compass,
  Crown,
  Droplets,
  Flame,
  Heart,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  Maximize2,
  Minimize2,
  Moon,
  Mountain,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Trees,
  UserX,
  Users,
  Waves,
  Wheat,
} from 'lucide-react';
import {
  ArenaThemeId,
  LocationId,
  PageWeatherState,
  SimulationPage,
  TeamSnapshot,
  TributeSnapshot,
} from '../engine/types';
import {
  BiomeLocationIconId,
  getArenaTheme,
  getThemeLocationLabel,
} from '../engine/arenaThemes';
import { TributeAvatar } from './TributeAvatar';
import { WeatherOverlay } from './WeatherOverlay';
import {
  GLOW_PALETTE,
  TributeGlowColor,
  formatGlowTooltip,
  getAvatarGlowPresentation,
  getCardGlowPresentation,
} from './tributeGlows';

interface LiveArenaMapProps {
  roster: TributeSnapshot[];
  teams: TeamSnapshot[];
  startRoster?: TributeSnapshot[];
  startTeams?: TeamSnapshot[];
  activeWeather?: PageWeatherState;
  arenaThemeId?: ArenaThemeId;
  kaijuMapState?: SimulationPage['kaijuMapState'];
  biomeMapOverlay?: SimulationPage['biomeMapOverlay'];
  startBiomeMapOverlay?: SimulationPage['startBiomeMapOverlay'];
  selectedRegion: LocationId | 'all';
  onSelectRegion: (loc: LocationId | 'all') => void;
  tributeGlowsById?: Map<string, TributeGlowColor[]>;
  startGlowsById?: Map<string, TributeGlowColor[]>;
  onInspectTribute?: (tributeId: string, snapshot?: TributeSnapshot) => void;
}

const COMPACT_TRIBUTE_LIMIT = 6;

const BIOME_ICON_MAP: Record<
  BiomeLocationIconId,
  React.ComponentType<{ className?: string }>
> = {
  cornucopia: MapPin,
  trees: Trees,
  wheat: Wheat,
  waves: Waves,
  compass: Compass,
  mountain: Mountain,
  sun: Sun,
  droplets: Droplets,
  sparkles: Sparkles,
  snowflake: Snowflake,
  ice: Snowflake,
  leaf: Leaf,
  canopy: Trees,
  marsh: Droplets,
  landmark: Landmark,
  building: Building2,
  rubble: Layers,
};

const REGION_ORDER: { id: LocationId; accent: string }[] = [
  { id: 'cornucopia', accent: 'text-[#D4AF37]' },
  { id: 'forest', accent: 'text-[#10B981]' },
  { id: 'field', accent: 'text-[#F59E0B]' },
  { id: 'lake', accent: 'text-[#38BDF8]' },
];

const BIOME_MAP_PALETTE: Partial<
  Record<
    ArenaThemeId,
    {
      shellTint: string;
      cardBg: string;
      cardBorder: string;
      regionAccents: Record<LocationId, string>;
    }
  >
> & {
  classic: {
    shellTint: string;
    cardBg: string;
    cardBorder: string;
    regionAccents: Record<LocationId, string>;
  };
} = {
  classic: {
    shellTint: 'bg-[#181F26]',
    cardBg: 'bg-[#0F1419]/90',
    cardBorder: 'border-[#2A3441] hover:border-[#475569]',
    regionAccents: {
      cornucopia: 'text-[#D4AF37]',
      forest: 'text-[#10B981]',
      field: 'text-[#F59E0B]',
      lake: 'text-[#38BDF8]',
    },
  },
  desert: {
    shellTint: 'bg-[#1E1712]',
    cardBg: 'bg-[#17110C]/90',
    cardBorder: 'border-[#5C3A21]/60 hover:border-[#D97706]/80',
    regionAccents: {
      cornucopia: 'text-[#F59E0B]',
      forest: 'text-[#EA580C]',
      field: 'text-[#FBBF24]',
      lake: 'text-[#2DD4BF]',
    },
  },
  tundra: {
    shellTint: 'bg-[#121C26]',
    cardBg: 'bg-[#0C141D]/90',
    cardBorder: 'border-[#264663]/70 hover:border-[#7DD3FC]/75',
    regionAccents: {
      cornucopia: 'text-[#E0F2FE]',
      forest: 'text-[#38BDF8]',
      field: 'text-[#93C5FD]',
      lake: 'text-[#67E8F9]',
    },
  },
  jungle: {
    shellTint: 'bg-[#111E19]',
    cardBg: 'bg-[#0B1511]/90',
    cardBorder: 'border-[#1E4635]/75 hover:border-[#34D399]/75',
    regionAccents: {
      cornucopia: 'text-[#A3E635]',
      forest: 'text-[#10B981]',
      field: 'text-[#4ADE80]',
      lake: 'text-[#2DD4BF]',
    },
  },
  ruins: {
    shellTint: 'bg-[#191B20]',
    cardBg: 'bg-[#111318]/90',
    cardBorder: 'border-[#3F4552]/70 hover:border-[#F59E0B]/70',
    regionAccents: {
      cornucopia: 'text-[#F59E0B]',
      forest: 'text-[#94A3B8]',
      field: 'text-[#CBD5E1]',
      lake: 'text-[#60A5FA]',
    },
  },
  volcano: {
    shellTint: 'bg-[#1E110E]',
    cardBg: 'bg-[#160B09]/90',
    cardBorder: 'border-[#5E2A1B]/75 hover:border-[#FF5A1F]/80',
    regionAccents: {
      cornucopia: 'text-[#FF5A1F]',
      forest: 'text-[#FB923C]',
      field: 'text-[#FACC15]',
      lake: 'text-[#F59E0B]',
    },
  },
  archipelago: {
    shellTint: 'bg-[#0C1D26]',
    cardBg: 'bg-[#08141B]/90',
    cardBorder: 'border-[#1F4B5E]/75 hover:border-[#14B8A6]/80',
    regionAccents: {
      cornucopia: 'text-[#F59E0B]',
      forest: 'text-[#10B981]',
      field: 'text-[#FDE68A]',
      lake: 'text-[#2DD4BF]',
    },
  },
  bayou: {
    shellTint: 'bg-[#101C16]',
    cardBg: 'bg-[#0B1410]/90',
    cardBorder: 'border-[#274535]/75 hover:border-[#84CC16]/80',
    regionAccents: {
      cornucopia: 'text-[#A3E635]',
      forest: 'text-[#4ADE80]',
      field: 'text-[#84CC16]',
      lake: 'text-[#2DD4BF]',
    },
  },
  cavern: {
    shellTint: 'bg-[#0F1429]',
    cardBg: 'bg-[#090D1C]/90',
    cardBorder: 'border-[#2A396B]/75 hover:border-[#22D3EE]/80',
    regionAccents: {
      cornucopia: 'text-[#22D3EE]',
      forest: 'text-[#818CF8]',
      field: 'text-[#E879F9]',
      lake: 'text-[#38BDF8]',
    },
  },
  alpine: {
    shellTint: 'bg-[#131C29]',
    cardBg: 'bg-[#0D131D]/90',
    cardBorder: 'border-[#334866]/75 hover:border-[#60A5FA]/80',
    regionAccents: {
      cornucopia: 'text-[#FDE68A]',
      forest: 'text-[#34D399]',
      field: 'text-[#93C5FD]',
      lake: 'text-[#38BDF8]',
    },
  },
  biodome: {
    shellTint: 'bg-[#0C1D26]',
    cardBg: 'bg-[#07131A]/90',
    cardBorder: 'border-[#214B61]/75 hover:border-[#34D399]/80',
    regionAccents: {
      cornucopia: 'text-[#34D399]',
      forest: 'text-[#10B981]',
      field: 'text-[#67E8F9]',
      lake: 'text-[#38BDF8]',
    },
  },
  moor: {
    shellTint: 'bg-[#191522]',
    cardBg: 'bg-[#120F18]/90',
    cardBorder: 'border-[#443A57]/75 hover:border-[#C084FC]/80',
    regionAccents: {
      cornucopia: 'text-[#FDBA74]',
      forest: 'text-[#A78BFA]',
      field: 'text-[#C084FC]',
      lake: 'text-[#93C5FD]',
    },
  },
  savanna: {
    shellTint: 'bg-[#1F160E]',
    cardBg: 'bg-[#160F09]/90',
    cardBorder: 'border-[#593B22]/75 hover:border-[#EA580C]/80',
    regionAccents: {
      cornucopia: 'text-[#F59E0B]',
      forest: 'text-[#D97706]',
      field: 'text-[#FDE047]',
      lake: 'text-[#38BDF8]',
    },
  },
};

function MapGlowIcon({ color }: { color: TributeGlowColor }) {
  const cls = `w-2.5 h-2.5 shrink-0 ${GLOW_PALETTE[color].textClass}`;
  switch (color) {
    case 'victor':
      return <Crown className={cls} aria-label="Victor" />;
    case 'death':
      return <Skull className={cls} aria-label="Fallen" />;
    case 'betrayal':
      return <UserX className={cls} aria-label="Betrayal" />;
    case 'combat':
      return <Swords className={cls} aria-label="Combat" />;
    case 'arena_event':
      return <Flame className={cls} aria-label="Arena Event" />;
    case 'donation':
      return <Sparkles className={cls} aria-label="Donation" />;
    case 'romance':
      return <Heart className={cls} aria-label="Romance" />;
    case 'alliance':
      return <Users className={cls} aria-label="Alliance" />;
    case 'thing':
      return <Skull className={cls} aria-label="Assimilated by The Thing" />;
    case 'borg':
      return <Skull className={cls} aria-label="Hive-Mind / Undead" />;
    case 'cursed':
      return <Sparkles className={cls} aria-label="Biome Effect" />;
  }
}

export const LiveArenaMap: React.FC<LiveArenaMapProps> = ({
  roster,
  teams,
  startRoster,
  startTeams,
  activeWeather,
  arenaThemeId,
  kaijuMapState,
  biomeMapOverlay,
  startBiomeMapOverlay,
  selectedRegion,
  onSelectRegion,
  tributeGlowsById,
  startGlowsById,
  onInspectTribute,
}) => {
  // Open by default showing Start-of-Phase positions (zero spoilers)
  const [expanded, setExpanded] = useState(true);
  const [phaseViewMode, setPhaseViewMode] = useState<'start' | 'end'>('start');
  const [showAllTributes, setShowAllTributes] = useState(false);

  const activeRoster =
    phaseViewMode === 'start' && startRoster ? startRoster : roster;
  const activeTeams =
    phaseViewMode === 'start' && startTeams ? startTeams : teams;
  const activeGlowsById =
    phaseViewMode === 'start' ? startGlowsById : tributeGlowsById;
  const activeBiomeOverlay =
    phaseViewMode === 'start' && startBiomeMapOverlay
      ? startBiomeMapOverlay
      : biomeMapOverlay;

  const living = activeRoster.filter((t) => t.alive);
  const theme = getArenaTheme(arenaThemeId);
  const hasTruncatedRegion = REGION_ORDER.some(
    (reg) => living.filter((t) => t.location === reg.id).length > COMPACT_TRIBUTE_LIMIT
  );

  const weatherLabels: {
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[] = [];
  if (activeWeather?.isBloodMoon) {
    weatherLabels.push({
      label: 'Blood Moon',
      Icon: Moon,
      color: 'text-[#F87171]',
    });
  }
  if (activeWeather?.isThunderstorm) {
    const stormLabel =
      theme.id === 'tundra'
        ? 'Hailstorm'
        : theme.id === 'alpine'
        ? 'Ridge Squall'
        : theme.id === 'volcano'
        ? 'Ash-Lightning'
        : theme.id === 'cavern'
        ? 'Cave Tremor'
        : theme.id === 'biodome'
        ? 'Grid Surge'
        : 'Thunderstorm';
    const isSnowStorm = theme.id === 'tundra' || theme.id === 'alpine';
    weatherLabels.push({
      label: stormLabel,
      Icon: isSnowStorm ? Snowflake : CloudLightning,
      color: isSnowStorm ? 'text-[#BAE6FD]' : 'text-[#F59E0B]',
    });
  } else if (activeWeather?.isRaining) {
    const rainLabel =
      theme.id === 'tundra' || theme.id === 'alpine'
        ? 'Snowfall'
        : theme.id === 'volcano'
        ? 'Ashfall'
        : theme.id === 'cavern'
        ? 'Cave-Draft'
        : theme.id === 'biodome'
        ? 'Mist Sprinklers'
        : 'Rain';
    const isSnow = theme.id === 'tundra' || theme.id === 'alpine';
    weatherLabels.push({
      label: rainLabel,
      Icon: isSnow ? Snowflake : CloudRain,
      color: isSnow ? 'text-[#E0F2FE]' : theme.id === 'volcano' ? 'text-[#FB923C]' : 'text-[#38BDF8]',
    });
  }
  if (activeWeather?.isHeatwave) {
    weatherLabels.push({
      label: 'Heatwave',
      Icon: Sun,
      color: 'text-[#FB923C]',
    });
  }
  if (activeWeather?.isFreezingNight) {
    weatherLabels.push({
      label: 'Freezing Night',
      Icon: Snowflake,
      color: 'text-[#7DD3FC]',
    });
  }
  if (activeWeather?.isFoggy) {
    weatherLabels.push({
      label: 'Dense Fog (½ Encounters)',
      Icon: CloudFog,
      color: 'text-[#CBD5E1]',
    });
  }
  if (activeWeather?.hazardName) {
    const labelText = activeWeather.isFinalEvent
      ? `Final Event: ${activeWeather.hazardName}`
      : activeWeather.hazardLocation
      ? `Event: ${activeWeather.hazardName} (${getThemeLocationLabel(arenaThemeId, activeWeather.hazardLocation)})`
      : `Event: ${activeWeather.hazardName}`;
    weatherLabels.push({
      label: labelText,
      Icon: Flame,
      color: 'text-[#F87171]',
    });
  }

  const palette = BIOME_MAP_PALETTE[theme.id] ?? BIOME_MAP_PALETTE.classic;

  return (
    <div
      className={`relative overflow-hidden ${palette.shellTint} border rounded-xl p-4 space-y-3 ${
        activeWeather?.isBloodMoon ? 'border-[#EF4444]/65' : 'border-[#2A3441]'
      }`}
    >
      {activeWeather?.isBloodMoon && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(220,38,38,0.22), rgba(127,29,29,0.12) 60%, transparent 100%)',
          }}
        />
      )}
      <WeatherOverlay
        activeWeather={activeWeather}
        arenaThemeId={arenaThemeId}
        variant="map"
      />
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#D4AF37]" />
            )}
            <span>Live Arena Map</span>
          </button>

          {expanded && (
            <div
              role="group"
              aria-label="Live Arena Map phase timing"
              className="inline-flex items-center rounded-md border border-[#2A3441] bg-[#0F1419]/90 p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setPhaseViewMode('start')}
                aria-pressed={phaseViewMode === 'start'}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  phaseViewMode === 'start'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
                title="Show tribute positions at the beginning of this phase (no spoilers)"
              >
                Start of Phase
              </button>
              <button
                type="button"
                onClick={() => setPhaseViewMode('end')}
                aria-pressed={phaseViewMode === 'end'}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  phaseViewMode === 'end'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
                title="Show tribute positions and blended activity highlights by the end of this phase"
              >
                End of Phase
              </button>
            </div>
          )}

          {expanded && hasTruncatedRegion && (
            <button
              type="button"
              onClick={() => setShowAllTributes((prev) => !prev)}
              aria-pressed={showAllTributes}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showAllTributes
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                  : 'bg-[#0F1419]/80 border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC]'
              }`}
              title={
                showAllTributes
                  ? 'Return to compact 4-column region view'
                  : 'Expand the Live Arena Map to show every tribute in every location'
              }
            >
              {showAllTributes ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  <span>Compact Map</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  <span>Expand Full Map</span>
                </>
              )}
            </button>
          )}
          {expanded && selectedRegion !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectRegion('all')}
              className="text-[11px] font-medium text-[#D4AF37] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Show All Regions
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {weatherLabels.length === 0 ? (
            <span className="text-[#64748B]">Clear Skies</span>
          ) : (
            weatherLabels.map((w, idx) => (
              <span
                key={w.label}
                className={`inline-flex items-center gap-1 font-medium ${w.color}`}
              >
                {idx > 0 && <span className="text-[#475569] mr-1">·</span>}
                <w.Icon className="w-3.5 h-3.5 shrink-0" />
                {w.label}
              </span>
            ))
          )}
        </div>
      </div>

      {/* 4-Region Tactical Grid */}
      {expanded && (
        <div className="relative z-10 space-y-2.5">
          {theme.id !== 'classic' && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#94A3B8]">
              <span className="font-semibold text-[#CBD5E1]">{theme.name}</span>
              <span aria-hidden="true">·</span>
              <span>
                Escape Terrain:{' '}
                <span className="text-[#CBD5E1] capitalize">
                  {theme.terrain.climbFeatureNoun}
                </span>
              </span>
              {theme.terrain.stealthBonus !== 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Stealth:{' '}
                    <span
                      className={
                        theme.terrain.stealthBonus > 0
                          ? 'text-[#34D399]'
                          : 'text-[#FCA5A5]'
                      }
                    >
                      {theme.terrain.stealthBonus > 0 ? '+' : ''}
                      {Math.round(theme.terrain.stealthBonus * 100)}%
                    </span>
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                Sponsor Priority:{' '}
                <span className="text-[#D4AF37] capitalize">
                  {theme.terrain.sponsorPriority}
                </span>
              </span>
            </div>
          )}
          {activeBiomeOverlay?.bannerTitle && (
            <div className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/[0.08] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#FDE68A]">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>{activeBiomeOverlay.bannerTitle}</span>
              </div>
              {activeBiomeOverlay.bannerDetail && (
                <span className="text-[11px] text-[#CBD5E1]">
                  {activeBiomeOverlay.bannerDetail}
                </span>
              )}
            </div>
          )}
          <div
            className={`grid gap-2.5 ${
              showAllTributes
                ? 'grid-cols-1 md:grid-cols-2 gap-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {REGION_ORDER.map((reg) => {
              const inRegion = living.filter((t) => t.location === reg.id);
              const displayedTributes = showAllTributes
                ? inRegion
                : inRegion.slice(0, COMPACT_TRIBUTE_LIMIT);
              const hiddenInRegion = Math.max(
                0,
                inRegion.length - displayedTributes.length
              );
              const teamsInRegion = activeTeams.filter((tm) => tm.location === reg.id);
              const solosInRegion = inRegion.filter((t) => !t.teamLeaderName);
              const isFinalOuterHazard =
                Boolean(activeWeather?.isFinalEvent) && reg.id !== 'cornucopia';
              const isHazard =
                isFinalOuterHazard ||
                activeWeather?.hazardLocation === reg.id ||
                Boolean(activeWeather?.hazardLocations?.includes(reg.id));
              const isSelected = selectedRegion === reg.id;
              const regionLabel = theme.locationLabels[reg.id];
              const regionDesc = theme.locationDescriptions[reg.id];
              const Icon = BIOME_ICON_MAP[theme.locationIcons[reg.id]] ?? MapPin;
              const accentCls = palette.regionAccents[reg.id] ?? reg.accent;

              const hasGodzilla = Boolean(
                kaijuMapState?.godzillaAlive && kaijuMapState.godzillaLocation === reg.id
              );
              const hasGuestKaiju = Boolean(
                kaijuMapState?.guestKaiju && kaijuMapState.guestKaiju.location === reg.id
              );
              const hasKaijuThreat = hasGodzilla || hasGuestKaiju;
              const isTitanClashZone = hasGodzilla && hasGuestKaiju;

              const primaryRingBorder = isTitanClashZone
                ? 'border-[#38BDF8]/80'
                : hasGodzilla
                ? 'border-[#38BDF8]/75'
                : 'border-[#FB923C]/75';
              const secondaryRingBorder = isTitanClashZone
                ? 'border-[#FB923C]/80'
                : hasGodzilla
                ? 'border-[#0EA5E9]/65'
                : 'border-[#F97316]/65';
              const seismicAuraStyle: React.CSSProperties | undefined = hasKaijuThreat
                ? {
                    background: isTitanClashZone
                      ? 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.24) 0%, rgba(251, 146, 60, 0.22) 48%, transparent 76%)'
                      : hasGodzilla
                      ? 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.26) 0%, rgba(14, 165, 233, 0.12) 48%, transparent 76%)'
                      : 'radial-gradient(circle at 50% 45%, rgba(251, 146, 60, 0.26) 0%, rgba(234, 88, 12, 0.12) 48%, transparent 76%)',
                  }
                : undefined;

              return (
                <div
                  key={reg.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectRegion(isSelected ? 'all' : reg.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRegion(isSelected ? 'all' : reg.id);
                    }
                  }}
                  className={`relative overflow-hidden text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#D4AF37]/10 border-[#D4AF37]'
                      : isTitanClashZone
                      ? 'bg-[#0C1929]/90 border-[#FB923C]/80 shadow-[0_0_22px_rgba(56,189,248,0.22),0_0_18px_rgba(251,146,60,0.24)]'
                      : hasGodzilla
                      ? 'bg-[#081A2B]/90 border-[#38BDF8]/75 shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:border-[#7DD3FC]'
                      : hasGuestKaiju
                      ? 'bg-[#221108]/90 border-[#FB923C]/75 shadow-[0_0_20px_rgba(251,146,60,0.22)] hover:border-[#FDBA74]'
                      : isHazard
                      ? 'bg-[#EF4444]/12 border-[#EF4444]/55 hover:border-[#EF4444]'
                      : `${palette.cardBg} ${palette.cardBorder}`
                  }`}
                >
                  {/* Pulsating Seismic Threat Radius Overlay for Godzilla / Active Kaiju */}
                  {hasKaijuThreat && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
                    >
                      <div
                        className="kaiju-seismic-aura absolute inset-0"
                        style={seismicAuraStyle}
                      />
                      <span
                        className={`kaiju-seismic-ring absolute left-1/2 top-1/2 w-32 h-32 rounded-full border-2 ${primaryRingBorder}`}
                      />
                      <span
                        className={`kaiju-seismic-ring-delayed absolute left-1/2 top-1/2 w-32 h-32 rounded-full border-2 ${secondaryRingBorder}`}
                      />
                      <span
                        className={`kaiju-seismic-ring-outer absolute left-1/2 top-1/2 w-32 h-32 rounded-full border ${primaryRingBorder}`}
                      />
                    </div>
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${accentCls}`} />
                        <span className="text-xs font-bold text-[#F8FAFC] truncate">
                          {regionLabel}
                        </span>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#D4AF37] shrink-0">
                        {inRegion.length}
                      </span>
                    </div>

                    <div className="mt-0.5 text-[10px] text-[#64748B] truncate">
                      {regionDesc}
                    </div>

                    {isHazard && activeWeather?.hazardName && (
                      <div className="mt-1 text-[11px] font-semibold text-[#FCA5A5] truncate">
                        Active: {activeWeather.hazardName}
                      </div>
                    )}

                    {hasKaijuThreat && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {hasGodzilla && (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0284C7]/25 border border-[#38BDF8]/75 text-[10px] font-mono font-bold text-[#7DD3FC]">
                            <span className="relative flex h-2 w-2 shrink-0">
                              <span className="kaiju-beacon-ping absolute inline-flex h-full w-full rounded-full bg-[#38BDF8]" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7DD3FC]" />
                            </span>
                            <Flame className="w-3 h-3 text-[#38BDF8] shrink-0" />
                            <span>GODZILLA · SEISMIC ZONE</span>
                          </div>
                        )}

                        {hasGuestKaiju && kaijuMapState?.guestKaiju && (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#EA580C]/25 border border-[#FB923C]/75 text-[10px] font-mono font-bold text-[#FDBA74]">
                            <span className="relative flex h-2 w-2 shrink-0">
                              <span className="kaiju-beacon-ping absolute inline-flex h-full w-full rounded-full bg-[#FB923C]" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FDBA74]" />
                            </span>
                            <Flame className="w-3 h-3 text-[#FB923C] shrink-0" />
                            <span>KAIJU: {kaijuMapState.guestKaiju.name.toUpperCase()}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {activeBiomeOverlay && (() => {
                      const secOverlay = activeBiomeOverlay.sectorOverlays[reg.id];
                      const regEntities = activeBiomeOverlay.entities.filter(
                        (e) => e.location === reg.id
                      );
                      if ((!secOverlay || secOverlay.badges.length === 0) && regEntities.length === 0) {
                        return null;
                      }
                      return (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {secOverlay?.badges.map((b, idx) => (
                            <span
                              key={`sec_${idx}`}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                                b.tone === 'danger'
                                  ? 'bg-[#EF4444]/20 border-[#EF4444]/60 text-[#FCA5A5]'
                                  : b.tone === 'warn'
                                  ? 'bg-[#F59E0B]/20 border-[#F59E0B]/60 text-[#FDE68A]'
                                  : b.tone === 'magic'
                                  ? 'bg-[#A855F7]/20 border-[#A855F7]/60 text-[#E9D5FF]'
                                  : 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#BAE6FD]'
                              }`}
                            >
                              {b.label}
                            </span>
                          ))}
                        {regEntities.map((ent) => (
                          <span
                            key={ent.id}
                            title={ent.detail ?? ent.name}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border bg-[#0F1419]/85"
                            style={{
                              borderColor: `${ent.colorHex}99`,
                              color: ent.colorHex,
                            }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: ent.colorHex }}
                            />
                            {ent.name}
                          </span>
                        ))}
                      </div>
                    );
                  })()}

                  <div className="mt-1.5 text-[11px] text-[#94A3B8] font-mono tabular-nums">
                    {teamsInRegion.length > 0 && (
                      <span>
                        {teamsInRegion.length}{' '}
                        {teamsInRegion.length === 1 ? 'team' : 'teams'}
                      </span>
                    )}
                    {teamsInRegion.length > 0 && solosInRegion.length > 0 && (
                      <span className="mx-1 text-[#475569]">·</span>
                    )}
                    {solosInRegion.length > 0 && (
                      <span>
                        {solosInRegion.length}{' '}
                        {solosInRegion.length === 1 ? 'solo' : 'solos'}
                      </span>
                    )}
                    {inRegion.length === 0 && (
                      <span className="text-[#475569]">Empty</span>
                    )}
                  </div>

                  {inRegion.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {displayedTributes.map((t) => {
                        const glowColors = activeGlowsById?.get(t.id) ?? [];
                        const activeColor = t.teamColor ?? t.nameColor;
                        const cardGlow = getCardGlowPresentation(glowColors, {
                          neutralClass: 'border-[#2A3441]/80 bg-[#131920]/85',
                          tributeColor: activeColor,
                        });
                        const avatarGlow = getAvatarGlowPresentation(glowColors, {
                          tributeColor: activeColor,
                        });
                        const tooltip = formatGlowTooltip(
                          t.name,
                          t.district,
                          glowColors,
                          false
                        );
                        return (
                          <span
                            key={t.id}
                            role={onInspectTribute ? 'button' : undefined}
                            tabIndex={onInspectTribute ? 0 : undefined}
                            title={tooltip}
                            style={cardGlow.style}
                            onClick={(e) => {
                              if (!onInspectTribute) return;
                              e.stopPropagation();
                              onInspectTribute(t.id, t);
                            }}
                            onKeyDown={(e) => {
                              if (!onInspectTribute) return;
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                onInspectTribute(t.id, t);
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] text-[#E6ECF2] transition-colors max-w-full ${cardGlow.className} ${
                              onInspectTribute
                                ? 'hover:brightness-110 cursor-pointer'
                                : ''
                            }`}
                          >
                            <TributeAvatar
                              src={t.avatarUrl}
                              name={t.name}
                              nameColor={activeColor}
                              size="xs"
                              showFallback
                              style={avatarGlow.style}
                              className={`!w-4 !h-4 !text-[8px] ${avatarGlow.className}`}
                            />
                            <span
                              className={`truncate font-semibold ${
                                showAllTributes ? 'max-w-[140px]' : 'max-w-[92px]'
                              }`}
                              style={activeColor ? { color: activeColor } : undefined}
                            >
                              {t.name}
                            </span>
                            {showAllTributes && (
                              <span className="text-[9px] font-mono text-[#94A3B8] shrink-0">
                                D{t.district}
                              </span>
                            )}
                            {glowColors.map((c) => (
                              <MapGlowIcon key={c} color={c} />
                            ))}
                          </span>
                        );
                      })}
                      {hiddenInRegion > 0 && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAllTributes(true);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              setShowAllTributes(true);
                            }
                          }}
                          title="Expand Live Arena Map to view every tribute in each location"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[10px] font-mono font-semibold text-[#F5D76E] hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
                        >
                          <Maximize2 className="w-2.5 h-2.5 shrink-0" />
                          +{hiddenInRegion} more
                        </span>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
