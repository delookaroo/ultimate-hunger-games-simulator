import React, { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  CloudFog,
  CloudLightning,
  CloudRain,
  Compass,
  Droplets,
  Flame,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  Moon,
  Mountain,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Trees,
  Users,
  Waves,
  Wheat,
} from 'lucide-react';
import {
  ArenaThemeId,
  LocationId,
  PageWeatherState,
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

export interface TributeTurnActivity {
  combat: boolean;
  alliance: boolean;
}

interface LiveArenaMapProps {
  roster: TributeSnapshot[];
  teams: TeamSnapshot[];
  activeWeather?: PageWeatherState;
  arenaThemeId?: ArenaThemeId;
  selectedRegion: LocationId | 'all';
  onSelectRegion: (loc: LocationId | 'all') => void;
  turnActivityById?: Map<string, TributeTurnActivity>;
  onInspectTribute?: (tributeId: string) => void;
}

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

const BIOME_MAP_PALETTE: Record<
  ArenaThemeId,
  {
    shellTint: string;
    cardBg: string;
    cardBorder: string;
    regionAccents: Record<LocationId, string>;
  }
> = {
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
};

export const LiveArenaMap: React.FC<LiveArenaMapProps> = ({
  roster,
  teams,
  activeWeather,
  arenaThemeId,
  selectedRegion,
  onSelectRegion,
  turnActivityById,
  onInspectTribute,
}) => {
  // Hidden by default to avoid spoilers; users can expand via the dropdown arrow
  const [expanded, setExpanded] = useState(false);

  const living = roster.filter((t) => t.alive);
  const theme = getArenaTheme(arenaThemeId);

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
    weatherLabels.push({
      label: theme.id === 'tundra' ? 'Hailstorm' : 'Thunderstorm',
      Icon: theme.id === 'tundra' ? Snowflake : CloudLightning,
      color: theme.id === 'tundra' ? 'text-[#BAE6FD]' : 'text-[#F59E0B]',
    });
  } else if (activeWeather?.isRaining) {
    weatherLabels.push({
      label: theme.id === 'tundra' ? 'Snowfall' : 'Rain',
      Icon: theme.id === 'tundra' ? Snowflake : CloudRain,
      color: theme.id === 'tundra' ? 'text-[#E0F2FE]' : 'text-[#38BDF8]',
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#D4AF37]" />
            )}
            <span>Live Arena Map</span>
          </button>
          {!expanded && (
            <span className="text-[11px] text-[#64748B]">
              (Hidden to avoid spoilers)
            </span>
          )}
          {expanded && selectedRegion !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectRegion('all')}
              className="text-[11px] font-medium text-[#D4AF37] hover:underline cursor-pointer"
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

      {/* 4-Region Tactical Grid (collapsed by default) */}
      {expanded && (
        <div className="relative z-10 space-y-2.5">
          {theme.id !== 'classic' && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#94A3B8]">
              <span className="font-semibold text-[#CBD5E1]">{theme.name}</span>
              <span aria-hidden="true">·</span>
              <span>
                Escape Terrain: <span className="text-[#CBD5E1] capitalize">{theme.terrain.climbFeatureNoun}</span>
              </span>
              {theme.terrain.stealthBonus !== 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Stealth:{' '}
                    <span className={theme.terrain.stealthBonus > 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'}>
                      {theme.terrain.stealthBonus > 0 ? '+' : ''}
                      {Math.round(theme.terrain.stealthBonus * 100)}%
                    </span>
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                Sponsor Priority: <span className="text-[#D4AF37] capitalize">{theme.terrain.sponsorPriority}</span>
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {REGION_ORDER.map((reg) => {
            const inRegion = living.filter((t) => t.location === reg.id);
            const teamsInRegion = teams.filter((tm) => tm.location === reg.id);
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

            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => onSelectRegion(isSelected ? 'all' : reg.id)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#D4AF37]/10 border-[#D4AF37]'
                    : isHazard
                    ? 'bg-[#EF4444]/12 border-[#EF4444]/55 hover:border-[#EF4444]'
                    : `${palette.cardBg} ${palette.cardBorder}`
                }`}
              >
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
                    {inRegion.slice(0, 6).map((t) => {
                      const act = turnActivityById?.get(t.id);
                      const hasCombat = Boolean(act?.combat);
                      const hasAlliance = Boolean(act?.alliance);
                      const cardGlowClass =
                        hasCombat && hasAlliance
                          ? 'tribute-card-dual-pulse bg-[#181F26]/95'
                          : hasCombat
                          ? 'tribute-card-combat-pulse bg-[#EF4444]/[0.08]'
                          : hasAlliance
                          ? 'tribute-card-alliance-pulse bg-[#10B981]/[0.08]'
                          : 'border-[#2A3441]/80 bg-[#131920]/85';
                      const avatarGlowClass =
                        hasCombat && hasAlliance
                          ? 'tribute-avatar-dual-pulse'
                          : hasCombat
                          ? 'tribute-avatar-combat-pulse'
                          : hasAlliance
                          ? 'tribute-avatar-alliance-pulse'
                          : '';
                      const activityTitle =
                        hasCombat && hasAlliance
                          ? `${t.name} — Engaged in combat & formed an alliance this turn`
                          : hasCombat
                          ? `${t.name} — Engaged in combat this turn`
                          : hasAlliance
                          ? `${t.name} — Formed an alliance this turn`
                          : t.name;
                      return (
                        <span
                          key={t.id}
                          role={onInspectTribute ? 'button' : undefined}
                          tabIndex={onInspectTribute ? 0 : undefined}
                          title={activityTitle}
                          onClick={(e) => {
                            if (!onInspectTribute) return;
                            e.stopPropagation();
                            onInspectTribute(t.id);
                          }}
                          onKeyDown={(e) => {
                            if (!onInspectTribute) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onInspectTribute(t.id);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] text-[#E6ECF2] transition-colors max-w-full ${cardGlowClass} ${
                            onInspectTribute ? 'hover:border-[#D4AF37]/70 cursor-pointer' : ''
                          }`}
                        >
                          <TributeAvatar
                            src={t.avatarUrl}
                            name={t.name}
                            size="xs"
                            showFallback
                            className={`!w-4 !h-4 !text-[8px] ${avatarGlowClass}`}
                          />
                          <span className="truncate max-w-[92px] font-medium">
                            {t.name}
                          </span>
                          {hasCombat && (
                            <Swords
                              className="w-2.5 h-2.5 text-[#F87171] shrink-0"
                              aria-label="Combat"
                            />
                          )}
                          {hasAlliance && (
                            <Users
                              className="w-2.5 h-2.5 text-[#34D399] shrink-0"
                              aria-label="Alliance"
                            />
                          )}
                        </span>
                      );
                    })}
                    {inRegion.length > 6 && (
                      <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#94A3B8]">
                        +{inRegion.length - 6} more
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
};
