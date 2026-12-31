import React, { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Atom,
  Building2,
  Camera,
  Castle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  CloudFog,
  CloudLightning,
  CloudRain,
  Compass,
  Cpu,
  Crosshair,
  Crown,
  Droplets,
  Eye,
  Factory,
  Flame,
  FlaskConical,
  Footprints,
  Gamepad2,
  Ghost,
  Gift,
  Heart,
  Hexagon,
  History,
  Home,
  Landmark,
  Layers,
  Leaf,
  Lock,
  MapPin,
  Maximize2,
  Microscope,
  Minimize2,
  Moon,
  Mountain,
  Music,
  Pause,
  Play,
  Radio,
  Rocket,
  RotateCcw,
  Shield,
  Ship,
  Siren,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Tent,
  TrainFront,
  Trees,
  UserX,
  Users,
  Utensils,
  Waves,
  Wheat,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { KaijuIcon } from './MonsterAndKaijuIcons';
import {
  ArenaThemeId,
  BiomeMapEntity,
  BossEntitySnapshot,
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
import { getTributeInkStyle } from '../engine/tributeColors';
import { WeatherOverlay } from './WeatherOverlay';
import {
  GLOW_PALETTE,
  TributeGlowColor,
  formatGlowTooltip,
  getAvatarGlowPresentation,
  getCardGlowPresentation,
} from './tributeGlows';
import { LabyrinthArenaMap } from './LabyrinthArenaMap';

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
  onInspectBoss?: (boss: BossEntitySnapshot) => void;
  /** Full simulation pages up to current point to power Map Movement Replay & cumulative Kill Markers */
  allPages?: SimulationPage[];
  /** Current page index in allPages (live mode respects no-spoilers up to this index) */
  currentPageIndex?: number;
  /** When true (e.g. on Results page), opens directly in full-match Map Replay mode */
  replayOnlyMode?: boolean;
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
  ship: Ship,
  anchor: Anchor,
  lock: Lock,
  train: TrainFront,
  camera: Camera,
  wrench: Wrench,
  utensils: Utensils,
  flame: Flame,
  skull: Skull,
  castle: Castle,
  rocket: Rocket,
  zap: Zap,
  flask: FlaskConical,
  shield: Shield,
  eye: Eye,
  cpu: Cpu,
  gamepad: Gamepad2,
  radio: Radio,
  clapperboard: Clapperboard,
  tent: Tent,
  music: Music,
  ghost: Ghost,
  siren: Siren,
  crosshair: Crosshair,
  atom: Atom,
  crown: Crown,
  wind: Wind,
  gift: Gift,
  home: Home,
  hexagon: Hexagon,
  factory: Factory,
  footprints: Footprints,
  swords: Swords,
  microscope: Microscope,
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
    case 'black_lantern':
      return <Skull className={cls} aria-label="Black Lantern" />;
    case 'white_lantern':
      return <Sparkles className={cls} aria-label="White Lantern" />;
    case 'borg':
      return <Skull className={cls} aria-label="Borg Collective" />;
    case 'cursed':
      return <Sparkles className={cls} aria-label="Biome Effect" />;
    case 'revival':
      return <Sparkles className={cls} aria-label="Revived" />;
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
  onInspectBoss,
  allPages,
  currentPageIndex,
  replayOnlyMode = false,
}) => {
  // Open by default showing Start-of-Phase positions (zero spoilers)
  const [expanded, setExpanded] = useState(true);
  const [phaseViewMode, setPhaseViewMode] = useState<'start' | 'end'>('start');
  const [showAllTributes, setShowAllTributes] = useState(false);
  const [replayMode, setReplayMode] = useState(Boolean(replayOnlyMode));
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [showKillMarkers, setShowKillMarkers] = useState(true);
  const [expandedKillRegions, setExpandedKillRegions] = useState<Record<string, boolean>>({});

  // Arena pages eligible for map replay & kill marker history (strictly <= currentPageIndex in live view)
  const arenaTimelinePages = useMemo(() => {
    if (!allPages || allPages.length === 0) return [];
    const maxIdx =
      replayOnlyMode || currentPageIndex === undefined
        ? allPages.length - 1
        : Math.min(currentPageIndex, allPages.length - 1);
    return allPages
      .slice(0, maxIdx + 1)
      .filter(
        (p) =>
          p.kind !== 'training' &&
          p.kind !== 'fallen' &&
          p.kind !== 'results'
      );
  }, [allPages, currentPageIndex, replayOnlyMode]);

  const canReplay = arenaTimelinePages.length >= 2;
  const isReplaying = (replayOnlyMode || replayMode) && arenaTimelinePages.length > 0;
  const safeReplayIndex = Math.max(
    0,
    Math.min(replayIndex, Math.max(0, arenaTimelinePages.length - 1))
  );

  // Stop replay playback if we exit replay mode or reach the final frame
  useEffect(() => {
    if (!replayPlaying || !isReplaying) return;
    if (safeReplayIndex >= arenaTimelinePages.length - 1) {
      setReplayPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReplayIndex((idx) => Math.min(idx + 1, arenaTimelinePages.length - 1));
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [replayPlaying, isReplaying, safeReplayIndex, arenaTimelinePages.length]);

  const replayPage = isReplaying ? arenaTimelinePages[safeReplayIndex] : undefined;
  const prevReplayPage =
    isReplaying && safeReplayIndex > 0
      ? arenaTimelinePages[safeReplayIndex - 1]
      : undefined;

  const effectiveWeather: PageWeatherState | undefined = isReplaying
    ? replayPage?.activeWeather ??
      (replayPage?.kind === 'bloodbath'
        ? {
            hazardName: 'The Bloodbath',
            hazardLocation: 'cornucopia',
            hazardLocations: ['cornucopia'],
            hazardEventId: 'bloodbath',
          }
        : undefined)
    : activeWeather;

  const effectiveKaijuState = isReplaying ? replayPage?.kaijuMapState : kaijuMapState;
  const prevKaijuState = isReplaying
    ? prevReplayPage?.kaijuMapState
    : arenaTimelinePages.length >= 2
    ? arenaTimelinePages[arenaTimelinePages.length - 2]?.kaijuMapState
    : undefined;

  const activeRoster = isReplaying
    ? replayPage?.rosterSnapshot ?? roster
    : phaseViewMode === 'start' && startRoster
    ? startRoster
    : roster;
  const activeTeams = isReplaying
    ? replayPage?.teamsSnapshot ?? []
    : phaseViewMode === 'start' && startTeams
    ? startTeams
    : teams;
  const activeGlowsById = isReplaying
    ? undefined
    : phaseViewMode === 'start'
    ? startGlowsById
    : tributeGlowsById;
  const activeBiomeOverlay = isReplaying
    ? replayPage?.biomeMapOverlay
    : phaseViewMode === 'start' && startBiomeMapOverlay
    ? startBiomeMapOverlay
    : biomeMapOverlay;

  // Movement trail comparison: where each living tribute was immediately before this snapshot
  const movedFromById = useMemo(() => {
    const map = new Map<string, LocationId>();
    const prevList = isReplaying
      ? prevReplayPage?.rosterSnapshot ?? replayPage?.startRosterSnapshot
      : phaseViewMode === 'end'
      ? startRoster
      : arenaTimelinePages.length >= 2
      ? arenaTimelinePages[arenaTimelinePages.length - 2]?.rosterSnapshot
      : undefined;
    if (!prevList) return map;
    const prevLocMap = new Map(prevList.map((t) => [t.id, t.location]));
    for (const t of activeRoster) {
      if (!t.alive) continue;
      const prevLoc = prevLocMap.get(t.id);
      if (prevLoc && prevLoc !== t.location) {
        map.set(t.id, prevLoc);
      }
    }
    return map;
  }, [isReplaying, prevReplayPage, replayPage, phaseViewMode, startRoster, arenaTimelinePages, activeRoster]);

  // Cumulative sector kill markers up through the currently inspected/replayed phase (zero spoilers in Start of Phase!)
  const sectorKillsByLoc = useMemo(() => {
    const byLoc: Record<
      LocationId,
      {
        id: string;
        name: string;
        district: number;
        phaseTitle: string;
        cause: string;
        isThisPhase: boolean;
        snapshot: TributeSnapshot;
      }[]
    > = {
      cornucopia: [],
      forest: [],
      field: [],
      lake: [],
    };
    if (arenaTimelinePages.length === 0) return byLoc;

    const cutoffIdx = isReplaying
      ? safeReplayIndex
      : phaseViewMode === 'start'
      ? arenaTimelinePages.length - 2
      : arenaTimelinePages.length - 1;

    if (cutoffIdx < 0) return byLoc;

    const recordedDeadIds = new Set<string>();
    for (let i = 0; i <= cutoffIdx; i++) {
      const p = arenaTimelinePages[i];
      for (const t of p.rosterSnapshot) {
        if (!t.alive && !recordedDeadIds.has(t.id)) {
          recordedDeadIds.add(t.id);
          const loc: LocationId =
            t.location === 'cornucopia' ||
            t.location === 'forest' ||
            t.location === 'field' ||
            t.location === 'lake'
              ? t.location
              : 'cornucopia';
          byLoc[loc].push({
            id: t.id,
            name: t.name,
            district: t.district,
            phaseTitle: p.title,
            cause: t.causeOfDeath ?? 'Eliminated',
            isThisPhase: i === cutoffIdx,
            snapshot: t,
          });
        }
      }
    }
    return byLoc;
  }, [arenaTimelinePages, isReplaying, safeReplayIndex, phaseViewMode]);

  const totalKillMarkers =
    sectorKillsByLoc.cornucopia.length +
    sectorKillsByLoc.forest.length +
    sectorKillsByLoc.field.length +
    sectorKillsByLoc.lake.length;

  const escapedTributes = activeRoster.filter(
    (t) => Boolean(t.alcatrazEscaped || t.biomeState?.alcatrazEscaped)
  );
  const living = activeRoster.filter(
    (t) => t.alive && !t.alcatrazEscaped && !t.biomeState?.alcatrazEscaped
  );
  const theme = getArenaTheme(arenaThemeId);
  const hasTruncatedRegion = REGION_ORDER.some(
    (reg) => living.filter((t) => t.location === reg.id).length > COMPACT_TRIBUTE_LIMIT
  );

  const weatherLabels: {
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[] = [];
  if (effectiveWeather?.isBloodMoon) {
    weatherLabels.push({
      label: theme.id === 'giant_insect_hive' ? 'Swarm Feeding Frenzy' : 'Blood Moon',
      Icon: Moon,
      color: theme.id === 'giant_insect_hive' ? 'text-[#FACC15]' : 'text-[#F87171]',
    });
  }
  if (effectiveWeather?.isThunderstorm) {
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
  } else if (effectiveWeather?.isRaining) {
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
  if (effectiveWeather?.isHeatwave) {
    weatherLabels.push({
      label: 'Heatwave',
      Icon: Sun,
      color: 'text-[#FB923C]',
    });
  }
  if (effectiveWeather?.isFreezingNight) {
    weatherLabels.push({
      label: 'Freezing Night',
      Icon: Snowflake,
      color: 'text-[#7DD3FC]',
    });
  }
  if (effectiveWeather?.isFoggy) {
    weatherLabels.push({
      label: 'Dense Fog (½ Encounters)',
      Icon: CloudFog,
      color: 'text-[#CBD5E1]',
    });
  }
  if (effectiveWeather?.hazardName) {
    const labelText = effectiveWeather.isFinalEvent
      ? `Final Event: ${effectiveWeather.hazardName}`
      : effectiveWeather.hazardLocation
      ? `Event: ${effectiveWeather.hazardName} (${getThemeLocationLabel(arenaThemeId, effectiveWeather.hazardLocation)})`
      : `Event: ${effectiveWeather.hazardName}`;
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
        effectiveWeather?.isBloodMoon ? 'border-[#EF4444]/65' : 'border-[#2A3441]'
      }`}
    >
      {effectiveWeather?.isBloodMoon && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(220,38,38,0.22), rgba(127,29,29,0.12) 60%, transparent 100%)',
          }}
        />
      )}
      <WeatherOverlay
        activeWeather={effectiveWeather}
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
            <span>{replayOnlyMode ? 'Arena Map Replay' : 'Live Arena Map'}</span>
          </button>

          {expanded && !replayOnlyMode && !isReplaying && (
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

          {expanded && !replayOnlyMode && canReplay && (
            <button
              type="button"
              onClick={() => {
                if (replayMode) {
                  setReplayPlaying(false);
                  setReplayMode(false);
                } else {
                  setReplayIndex(Math.max(0, arenaTimelinePages.length - 1));
                  setReplayMode(true);
                }
              }}
              aria-pressed={replayMode}
              title="Scrub and replay tribute movements, Kaiju paths, and sector kills across past phases"
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                replayMode
                  ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#BAE6FD]'
                  : 'bg-[#0F1419]/80 border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC]'
              }`}
            >
              <History className="w-3 h-3" />
              <span>{replayMode ? 'Exit Replay' : 'Replay Movement'}</span>
            </button>
          )}

          {expanded && escapedTributes.length > 0 && (
            <span
              title={escapedTributes
                .map((e) => `${e.name}${e.alcatrazEscapePhaseLabel ? ` (${e.alcatrazEscapePhaseLabel})` : ''}`)
                .join(', ')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7] text-[11px] font-medium whitespace-nowrap shrink-0"
            >
              <Anchor className="w-3 h-3" />
              <span>{escapedTributes.length} Escaped the Rock</span>
            </span>
          )}

          {expanded && totalKillMarkers > 0 && (
            <button
              type="button"
              onClick={() => setShowKillMarkers((v) => !v)}
              aria-pressed={showKillMarkers}
              title="Toggle sector kill markers showing where tributes fell"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showKillMarkers
                  ? 'bg-[#EF4444]/15 border-[#EF4444]/60 text-[#FCA5A5]'
                  : 'bg-[#0F1419]/80 border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Skull className="w-3 h-3" />
              <span>Kill Markers ({totalKillMarkers})</span>
            </button>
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

      {/* Interactive Movement Replay Scrubber Bar */}
      {expanded && isReplaying && replayPage && (
        <div className="relative z-10 rounded-lg border border-[#38BDF8]/40 bg-[#0F1419]/90 px-3.5 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setReplayPlaying(false);
                  setReplayIndex(0);
                }}
                disabled={safeReplayIndex === 0}
                title="Jump to start (Bloodbath)"
                aria-label="Restart map replay"
                className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#CBD5E1] hover:border-[#D4AF37]/60 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplayPlaying(false);
                  setReplayIndex((i) => Math.max(0, i - 1));
                }}
                disabled={safeReplayIndex === 0}
                title="Previous phase"
                aria-label="Previous replay phase"
                className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#CBD5E1] hover:border-[#D4AF37]/60 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (safeReplayIndex >= arenaTimelinePages.length - 1) {
                    setReplayIndex(0);
                    setReplayPlaying(true);
                  } else {
                    setReplayPlaying((v) => !v);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                  replayPlaying
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#6EE7B7]'
                    : 'bg-[#D4AF37] border-[#D4AF37] text-[#0F1419] hover:bg-[#E2C04F]'
                }`}
              >
                {replayPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{safeReplayIndex >= arenaTimelinePages.length - 1 ? 'Replay' : 'Play'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplayPlaying(false);
                  setReplayIndex((i) => Math.min(arenaTimelinePages.length - 1, i + 1));
                }}
                disabled={safeReplayIndex >= arenaTimelinePages.length - 1}
                title="Next phase"
                aria-label="Next replay phase"
                className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#CBD5E1] hover:border-[#D4AF37]/60 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-[#F8FAFC]">{replayPage.title}</span>
              <span aria-hidden="true" className="text-[#475569]">·</span>
              <span className="font-mono tabular-nums text-[#38BDF8]">
                Step {safeReplayIndex + 1}/{arenaTimelinePages.length}
              </span>
              <span aria-hidden="true" className="text-[#475569]">·</span>
              <span className="font-mono tabular-nums text-[#94A3B8]">
                {living.length} alive
              </span>
              {movedFromById.size > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#475569]">·</span>
                  <span className="font-mono tabular-nums text-[#6EE7B7]">
                    {movedFromById.size} moved
                  </span>
                </>
              )}
            </div>
          </div>

          <input
            type="range"
            aria-label="Map movement replay timeline"
            min={0}
            max={Math.max(0, arenaTimelinePages.length - 1)}
            value={safeReplayIndex}
            onChange={(e) => {
              setReplayPlaying(false);
              setReplayIndex(Number(e.target.value));
            }}
            className="w-full accent-[#D4AF37] cursor-pointer"
          />
        </div>
      )}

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
            <div className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/[0.08] px-3 py-2 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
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
              {activeBiomeOverlay.meterPct !== undefined && (
                <div className="flex items-center gap-2.5 pt-0.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E2E8F0] shrink-0">
                    {activeBiomeOverlay.meterLabel ?? 'Fuel'}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#0F1419] border border-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        activeBiomeOverlay.meterTone === 'danger'
                          ? 'bg-[#EF4444]'
                          : activeBiomeOverlay.meterTone === 'warn'
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#10B981]'
                      }`}
                      style={{
                        width: `${Math.max(0, Math.min(100, activeBiomeOverlay.meterPct))}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums font-bold shrink-0 ${
                      activeBiomeOverlay.meterTone === 'danger'
                        ? 'text-[#FCA5A5]'
                        : activeBiomeOverlay.meterTone === 'warn'
                        ? 'text-[#FDE68A]'
                        : 'text-[#6EE7B7]'
                    }`}
                  >
                    {Math.round(activeBiomeOverlay.meterPct)}%
                  </span>
                </div>
              )}
            </div>
          )}
          {arenaThemeId === 'labyrinth_maze' ? (
            <LabyrinthArenaMap
              roster={activeRoster}
              teams={activeTeams}
              labyrinthState={activeBiomeOverlay?.labyrinthMapState}
              activeWeather={effectiveWeather}
              onInspectTribute={onInspectTribute}
              onInspectBoss={onInspectBoss}
            />
          ) : (() => {
            const isSingleLocationBiome = arenaThemeId === 'original_capitol_arena';
            const isMatrixZionBiome = arenaThemeId === 'matrix_construct';
            const displayedRegions = isSingleLocationBiome ? [REGION_ORDER[0]] : REGION_ORDER;
            const teamByTributeId = new Map<string, TeamSnapshot>();
            for (const tm of activeTeams) {
              for (const mid of tm.memberIds ?? []) {
                teamByTributeId.set(mid, tm);
              }
            }
            const sortByTeamGrouping = (list: TributeSnapshot[]): TributeSnapshot[] => {
              const teamCounts = new Map<string, number>();
              for (const t of list) {
                const key = teamByTributeId.get(t.id)?.id ?? t.teamId ?? t.teamLeaderName ?? '';
                if (key) teamCounts.set(key, (teamCounts.get(key) ?? 0) + 1);
              }
              return [...list].sort((a, b) => {
                const ka = teamByTributeId.get(a.id)?.id ?? a.teamId ?? a.teamLeaderName ?? '';
                const kb = teamByTributeId.get(b.id)?.id ?? b.teamId ?? b.teamLeaderName ?? '';
                const ca = ka ? teamCounts.get(ka) ?? 0 : 0;
                const cb = kb ? teamCounts.get(kb) ?? 0 : 0;
                if ((ca >= 2) !== (cb >= 2)) return ca >= 2 ? -1 : 1;
                if (ca !== cb) return cb - ca;
                if (ka !== kb) return ka.localeCompare(kb);
                return a.district - b.district || a.name.localeCompare(b.name);
              });
            };
            const zionTributes = isMatrixZionBiome
              ? sortByTeamGrouping(living.filter((t) => Boolean(t.matrixInZion)))
              : [];
            const zionSmithInfiltrator = zionTributes.find((t) => Boolean(t.matrixSmithInRealWorld));
            const gridColsClass = isSingleLocationBiome
              ? 'grid-cols-1'
              : showAllTributes
              ? 'grid-cols-1 md:grid-cols-2 gap-3'
              : isMatrixZionBiome
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
            return (
          <div className={`grid gap-2.5 ${gridColsClass}`}>
            {displayedRegions.map((reg) => {
              const rawInRegion = isSingleLocationBiome
                ? living
                : isMatrixZionBiome
                ? living.filter((t) => !t.matrixInZion && t.location === reg.id)
                : living.filter((t) => t.location === reg.id);
              const inRegion = sortByTeamGrouping(rawInRegion);
              const displayedTributes =
                showAllTributes || isSingleLocationBiome
                  ? inRegion
                  : inRegion.slice(0, COMPACT_TRIBUTE_LIMIT);
              const hiddenInRegion = Math.max(
                0,
                inRegion.length - displayedTributes.length
              );
              const teamsInRegion = isSingleLocationBiome
                ? activeTeams
                : activeTeams.filter((tm) => tm.location === reg.id);
              const solosInRegion = inRegion.filter((t) => !t.teamLeaderName && !t.teamId);
              const isFinalOuterHazard =
                !isSingleLocationBiome &&
                Boolean(effectiveWeather?.isFinalEvent) &&
                reg.id !== 'cornucopia';
              const isHazard =
                isFinalOuterHazard ||
                (isSingleLocationBiome && Boolean(effectiveWeather?.hazardLocation || effectiveWeather?.isFinalEvent)) ||
                effectiveWeather?.hazardLocation === reg.id ||
                Boolean(effectiveWeather?.hazardLocations?.includes(reg.id));
              const isSelected = selectedRegion === reg.id;
              const regionLabel = theme.locationLabels[reg.id];
              const regionDesc = isSingleLocationBiome
                ? 'Single-location arena floor · All tributes fight face-to-face on open sand'
                : theme.locationDescriptions[reg.id];
              const Icon = BIOME_ICON_MAP[theme.locationIcons[reg.id]] ?? MapPin;
              const accentCls = palette.regionAccents[reg.id] ?? reg.accent;

              const hasGodzilla = Boolean(
                effectiveKaijuState?.godzillaAlive &&
                  (isSingleLocationBiome || effectiveKaijuState.godzillaLocation === reg.id)
              );
              const godzillaMovedFrom =
                hasGodzilla &&
                prevKaijuState?.godzillaAlive &&
                prevKaijuState.godzillaLocation &&
                prevKaijuState.godzillaLocation !== reg.id
                  ? theme.locationLabels[prevKaijuState.godzillaLocation]
                  : null;
              const hasGuestKaiju = Boolean(
                effectiveKaijuState?.guestKaiju && effectiveKaijuState.guestKaiju.location === reg.id
              );
              const guestKaijuMovedFrom =
                hasGuestKaiju &&
                prevKaijuState?.guestKaiju &&
                prevKaijuState.guestKaiju.name === effectiveKaijuState?.guestKaiju?.name &&
                prevKaijuState.guestKaiju.location !== reg.id
                  ? theme.locationLabels[prevKaijuState.guestKaiju.location]
                  : null;
              const hasKaijuThreat = hasGodzilla || hasGuestKaiju;
              const isTitanClashZone = hasGodzilla && hasGuestKaiju;
              const hasComicCrisisBoss = Boolean(
                activeBiomeOverlay?.entities?.some(
                  (ent) =>
                    (ent.id === 'comic_crisis_boss' ||
                      ent.id === 'nekron_boss' ||
                      ent.id.startsWith('black_lantern_')) &&
                    ent.location === reg.id
                )
              );
              const hasPulsatingThreat = hasKaijuThreat || hasComicCrisisBoss;
              const sectorKills = sectorKillsByLoc[reg.id] ?? [];
              const thisPhaseSectorKills = sectorKills.filter((k) => k.isThisPhase).length;
              const arrivalsCount = inRegion.filter((t) => movedFromById.has(t.id)).length;

              const primaryRingBorder = hasComicCrisisBoss
                ? 'border-[#EF4444]/80'
                : isTitanClashZone
                ? 'border-[#38BDF8]/80'
                : hasGodzilla
                ? 'border-[#38BDF8]/75'
                : 'border-[#FB923C]/75';
              const secondaryRingBorder = hasComicCrisisBoss
                ? 'border-[#A855F7]/75'
                : isTitanClashZone
                ? 'border-[#FB923C]/80'
                : hasGodzilla
                ? 'border-[#0EA5E9]/65'
                : 'border-[#F97316]/65';
              const seismicAuraStyle: React.CSSProperties | undefined = hasPulsatingThreat
                ? {
                    background: hasComicCrisisBoss
                      ? 'radial-gradient(circle at 50% 45%, rgba(239, 68, 68, 0.24) 0%, rgba(168, 85, 247, 0.16) 48%, transparent 76%)'
                      : isTitanClashZone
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
                      : hasComicCrisisBoss
                      ? 'bg-[#1F0B14]/90 border-[#EF4444]/80 shadow-[0_0_22px_rgba(239,68,68,0.24),0_0_16px_rgba(168,85,247,0.2)]'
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
                  {/* Pulsating Threat Radius Overlay for Kaiju & Marvel/DC Roaming Crisis Bosses */}
                  {hasPulsatingThreat && (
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

                    {isHazard && effectiveWeather?.hazardName && (
                      <div className="mt-1 text-[11px] font-semibold text-[#FCA5A5] truncate">
                        Active: {effectiveWeather.hazardName}
                      </div>
                    )}

                    {hasKaijuThreat && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {hasGodzilla && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!onInspectBoss) return;
                              const card: BossEntitySnapshot =
                                effectiveKaijuState?.godzillaBossCard ?? {
                                  id: 'boss_map_godzilla',
                                  name: 'Godzilla',
                                  title: 'King of the Monsters · Apex Kaiju',
                                  biomeId: arenaThemeId ?? 'godzilla_tokyo',
                                  accentHex: '#38BDF8',
                                  iconKind: 'kaiju',
                                  status: 'active',
                                  kills: 0,
                                  locationLabel: regionLabel,
                                  threatLevel: 'Apex Titan',
                                  traits: ['Atomic Breath', 'Seismic Footfall', 'Armored Dorsal Plates'],
                                  loreNote:
                                    'Atomic-powered Titan stalking the arena sectors and unleashing devastating Atomic Breath.',
                                };
                              onInspectBoss(card);
                            }}
                            title={
                              godzillaMovedFrom
                                ? `Godzilla moved here from ${godzillaMovedFrom} — Click to inspect Boss Card`
                                : 'Godzilla occupies this sector — Click to inspect Boss Card'
                            }
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0284C7]/25 border border-[#38BDF8]/75 text-[10px] font-mono font-bold text-[#7DD3FC] transition-all ${
                              onInspectBoss
                                ? 'cursor-pointer hover:bg-[#0284C7]/45 hover:border-[#7DD3FC]'
                                : ''
                            }`}
                          >
                            <span className="relative flex h-2 w-2 shrink-0">
                              <span className="kaiju-beacon-ping absolute inline-flex h-full w-full rounded-full bg-[#38BDF8]" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7DD3FC]" />
                            </span>
                            <KaijuIcon kaijuId="godzilla" className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                            <span>
                              GODZILLA{godzillaMovedFrom ? ` ← ${godzillaMovedFrom}` : ' · SEISMIC ZONE'}
                            </span>
                          </button>
                        )}

                        {hasGuestKaiju && effectiveKaijuState?.guestKaiju && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!onInspectBoss || !effectiveKaijuState.guestKaiju) return;
                              const card: BossEntitySnapshot =
                                effectiveKaijuState.guestKaijuBossCard ?? {
                                  id: `boss_map_kaiju_${effectiveKaijuState.guestKaiju.id}`,
                                  name: effectiveKaijuState.guestKaiju.name,
                                  title: 'Challenger Kaiju Titan',
                                  biomeId: arenaThemeId ?? 'godzilla_tokyo',
                                  accentHex: '#FB923C',
                                  iconKind: 'kaiju',
                                  status: 'active',
                                  kills: 0,
                                  locationLabel: regionLabel,
                                  threatLevel: 'Apex Titan',
                                  traits: ['Colossal Rampage', 'Titan Signature Attack'],
                                  loreNote: `${effectiveKaijuState.guestKaiju.name} has invaded the arena, devastating sectors and clashing with rival Titans.`,
                                };
                              onInspectBoss(card);
                            }}
                            title={
                              guestKaijuMovedFrom
                                ? `${effectiveKaijuState.guestKaiju.name} moved here from ${guestKaijuMovedFrom} — Click to inspect Boss Card`
                                : `${effectiveKaijuState.guestKaiju.name} occupies this sector — Click to inspect Boss Card`
                            }
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#EA580C]/25 border border-[#FB923C]/75 text-[10px] font-mono font-bold text-[#FDBA74] transition-all ${
                              onInspectBoss
                                ? 'cursor-pointer hover:bg-[#EA580C]/45 hover:border-[#FDBA74]'
                                : ''
                            }`}
                          >
                            <span className="relative flex h-2 w-2 shrink-0">
                              <span className="kaiju-beacon-ping absolute inline-flex h-full w-full rounded-full bg-[#FB923C]" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FDBA74]" />
                            </span>
                            <KaijuIcon kaijuId={effectiveKaijuState.guestKaiju.id} className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
                            <span>
                              KAIJU: {effectiveKaijuState.guestKaiju.name.toUpperCase()}
                              {guestKaijuMovedFrom ? ` ← ${guestKaijuMovedFrom}` : ''}
                            </span>
                          </button>
                        )}
                      </div>
                    )}

                    {activeBiomeOverlay && (() => {
                      const secOverlay = activeBiomeOverlay.sectorOverlays[reg.id];
                      const regEntities = isSingleLocationBiome
                        ? activeBiomeOverlay.entities
                        : activeBiomeOverlay.entities.filter((e) => e.location === reg.id);
                      if ((!secOverlay || secOverlay.badges.length === 0) && regEntities.length === 0) {
                        return null;
                      }
                      const resolveEntityTributeId = (ent: BiomeMapEntity): string | undefined => {
                        if (ent.tributeId) return ent.tributeId;
                        const prefixMatch = ent.id.match(/^(?:black_lantern|borg|flood|walker|clone)_(.+)$/);
                        if (prefixMatch?.[1]) return prefixMatch[1];
                        return undefined;
                      };
                      const mapEntityIconToBossKind = (
                        icon: BiomeMapEntity['icon']
                      ): BossEntitySnapshot['iconKind'] => {
                        switch (icon) {
                          case 'borg':
                            return 'borg';
                          case 'flood':
                            return 'flood';
                          case 'ring':
                            return 'lantern';
                          case 'beast':
                          case 'dino':
                          case 'giant':
                            return 'mutt';
                          case 'clone':
                          case 'army':
                            return 'agent';
                          default:
                            return 'villain';
                        }
                      };
                      const handleEntityClick = (
                        e: React.MouseEvent,
                        ent: BiomeMapEntity
                      ) => {
                        e.stopPropagation();
                        const linkedTributeId = resolveEntityTributeId(ent);
                        if (linkedTributeId && onInspectTribute) {
                          const snap =
                            activeRoster.find((r) => r.id === linkedTributeId) ??
                            roster.find((r) => r.id === linkedTributeId);
                          onInspectTribute(linkedTributeId, snap);
                          return;
                        }
                        if (onInspectBoss) {
                          const bossCard: BossEntitySnapshot = ent.bossCard ?? {
                            id: `boss_map_${ent.id}`,
                            name: ent.name,
                            title: ent.detail ?? 'Arena Threat Entity',
                            biomeId: arenaThemeId ?? 'classic',
                            accentHex: ent.colorHex,
                            iconKind: mapEntityIconToBossKind(ent.icon),
                            status: 'active',
                            kills: 0,
                            locationLabel: regionLabel,
                            threatLevel: 'High',
                            traits: ['Sector Presence'],
                            loreNote: ent.detail ?? `${ent.name} is active in this sector.`,
                          };
                          onInspectBoss(bossCard);
                        }
                      };
                      return (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {secOverlay?.badges.map((b, idx) => {
                            const lowerLabel = b.label.toLowerCase();
                            const matchedEntity = regEntities.find((ent) => {
                              const entLower = ent.name.toLowerCase();
                              if (lowerLabel.includes(entLower)) return true;
                              if (ent.id === 'nekron_boss' && lowerLabel.includes('nekron')) return true;
                              if (ent.id === 'comic_crisis_boss' && lowerLabel.startsWith('crisis:')) return true;
                              if (ent.id.startsWith('black_lantern_') && lowerLabel.startsWith('black lantern:')) {
                                const namePart = lowerLabel.replace(/^black lantern:\s*/i, '').trim();
                                return Boolean(namePart && entLower.includes(namePart));
                              }
                              return false;
                            });
                            const toneCls =
                              b.tone === 'danger'
                                ? 'bg-[#EF4444]/20 border-[#EF4444]/60 text-[#FCA5A5]'
                                : b.tone === 'warn'
                                ? 'bg-[#F59E0B]/20 border-[#F59E0B]/60 text-[#FDE68A]'
                                : b.tone === 'magic'
                                ? 'bg-[#A855F7]/20 border-[#A855F7]/60 text-[#E9D5FF]'
                                : 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#BAE6FD]';
                            if (matchedEntity && (onInspectBoss || onInspectTribute)) {
                              return (
                                <button
                                  key={`sec_${idx}`}
                                  type="button"
                                  onClick={(e) => handleEntityClick(e, matchedEntity)}
                                  title={`${matchedEntity.detail ?? matchedEntity.name} — Click to inspect card`}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer hover:brightness-125 transition-all ${toneCls}`}
                                >
                                  {b.label}
                                </button>
                              );
                            }
                            return (
                              <span
                                key={`sec_${idx}`}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${toneCls}`}
                              >
                                {b.label}
                              </span>
                            );
                          })}
                        {regEntities.map((ent) => {
                          const linkedTributeId = resolveEntityTributeId(ent);
                          const isClickable = Boolean(
                            (linkedTributeId && onInspectTribute) || onInspectBoss
                          );
                          const hint = linkedTributeId
                            ? `${ent.detail ?? ent.name} — Click to inspect Tribute Card`
                            : `${ent.detail ?? ent.name} — Click to inspect Boss Card`;
                          return (
                            <button
                              key={ent.id}
                              type="button"
                              onClick={(e) => handleEntityClick(e, ent)}
                              title={isClickable ? hint : ent.detail ?? ent.name}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border bg-[#0F1419]/90 transition-all ${
                                isClickable
                                  ? 'cursor-pointer hover:brightness-125 hover:scale-[1.03]'
                                  : ''
                              }`}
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
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}

                  <div className="mt-1.5 text-[11px] text-[#94A3B8] font-mono tabular-nums flex flex-wrap items-center gap-x-1">
                    {teamsInRegion.length > 0 && (
                      <span>
                        {teamsInRegion.length}{' '}
                        {teamsInRegion.length === 1 ? 'team' : 'teams'}
                      </span>
                    )}
                    {teamsInRegion.length > 0 && solosInRegion.length > 0 && (
                      <span className="text-[#475569]">·</span>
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
                    {arrivalsCount > 0 && (
                      <>
                        <span className="text-[#475569]">·</span>
                        <span className="text-[#6EE7B7]">
                          {arrivalsCount} arrived
                        </span>
                      </>
                    )}
                  </div>

                  {inRegion.length > 0 && (() => {
                    const clusters: { key: string; teamColor?: string; teamLabel?: string; members: TributeSnapshot[] }[] = [];
                    const clusterIdxByTeam = new Map<string, number>();
                    for (const t of displayedTributes) {
                      const tm = teamByTributeId.get(t.id);
                      const tKey = tm?.id ?? t.teamId ?? t.teamLeaderName ?? '';
                      if (tKey) {
                        const existing = clusterIdxByTeam.get(tKey);
                        if (existing !== undefined) {
                          clusters[existing].members.push(t);
                        } else {
                          clusterIdxByTeam.set(tKey, clusters.length);
                          clusters.push({
                            key: `team_${tKey}`,
                            teamColor: t.teamColor ?? undefined,
                            teamLabel: tm?.leaderName
                              ? `${tm.leaderName}'s Team`
                              : t.teamLeaderName
                              ? `${t.teamLeaderName}'s Team`
                              : 'Team',
                            members: [t],
                          });
                        }
                      } else {
                        clusters.push({ key: `solo_${t.id}`, members: [t] });
                      }
                    }

                    const renderTributeChip = (t: TributeSnapshot) => {
                      const baseGlowColors = activeGlowsById?.get(t.id) ?? [];
                      const glowColors: TributeGlowColor[] =
                        t.isAssimilatedThing && t.alive && !baseGlowColors.includes('thing')
                          ? ['thing', ...baseGlowColors]
                          : baseGlowColors;
                      const activeColor = t.teamColor ?? t.nameColor;
                      const movedFrom = movedFromById.get(t.id);
                      const movedFromLabel = movedFrom
                        ? theme.locationLabels[movedFrom]
                        : null;
                      const cardGlow = getCardGlowPresentation(glowColors, {
                        neutralClass: movedFrom
                          ? 'border-[#10B981]/55 bg-[#10B981]/[0.08]'
                          : 'border-[#2A3441]/80 bg-[#131920]/85',
                        tributeColor: activeColor,
                      });
                      const avatarGlow = getAvatarGlowPresentation(glowColors, {
                        tributeColor: activeColor,
                      });
                      const baseTooltip = formatGlowTooltip(
                        t.name,
                        t.district,
                        glowColors,
                        false
                      );
                      const tooltip = movedFromLabel
                        ? `${baseTooltip} · Moved from ${movedFromLabel}`
                        : baseTooltip;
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
                              activeColor ? 'tribute-ink' : ''
                            } ${showAllTributes ? 'max-w-[140px]' : 'max-w-[92px]'}`}
                            style={
                              activeColor
                                ? (getTributeInkStyle(activeColor) as React.CSSProperties)
                                : undefined
                            }
                          >
                            {t.name}
                          </span>
                          {movedFromLabel && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[9px] font-mono text-[#6EE7B7] shrink-0"
                              aria-label={`Arrived from ${movedFromLabel}`}
                            >
                              <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                          )}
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
                    };

                    return (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {clusters.map((cluster) =>
                        cluster.members.length >= 2 ? (
                          <div
                            key={cluster.key}
                            title={cluster.teamLabel}
                            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border bg-[#0B1016]/75 max-w-full"
                            style={{
                              borderColor: cluster.teamColor
                                ? `${cluster.teamColor}66`
                                : 'rgba(148,163,184,0.32)',
                            }}
                          >
                            {cluster.members.map((m) => renderTributeChip(m))}
                          </div>
                        ) : (
                          renderTributeChip(cluster.members[0])
                        )
                      )}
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
                    );
                  })()}

                  {/* Sector Kill Markers */}
                  {showKillMarkers && sectorKills.length > 0 && (() => {
                    const isKillsExpanded = Boolean(expandedKillRegions[reg.id]);
                    const visibleKills = isKillsExpanded
                      ? sectorKills
                      : sectorKills.slice(-4);
                    const hiddenKills = Math.max(0, sectorKills.length - visibleKills.length);
                    return (
                      <div className="mt-2.5 pt-2 border-t border-[#EF4444]/25 space-y-1">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#FCA5A5] font-semibold">
                            <Skull className="w-3 h-3 text-[#EF4444] shrink-0" />
                            {sectorKills.length} fallen here
                          </span>
                          {thisPhaseSectorKills > 0 && (
                            <span className="text-[#F87171] font-bold">
                              +{thisPhaseSectorKills} this phase
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {visibleKills.map((k) => {
                            const latestSnap =
                              activeRoster.find((r) => r.id === k.id) ??
                              roster.find((r) => r.id === k.id) ??
                              k.snapshot;
                            return (
                              <button
                                key={k.id}
                                type="button"
                                onClick={(e) => {
                                  if (!onInspectTribute) return;
                                  e.stopPropagation();
                                  onInspectTribute(k.id, latestSnap);
                                }}
                                title={`${k.name} (D${k.district}) · ${k.phaseTitle}: ${k.cause}${
                                  onInspectTribute ? ' — Click to view Tribute Card' : ''
                                }`}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] border transition-all ${
                                  k.isThisPhase
                                    ? 'bg-[#EF4444]/25 border-[#EF4444]/80 text-[#FEE2E2] font-semibold'
                                    : 'bg-[#0F1419]/80 border-[#EF4444]/30 text-[#94A3B8]'
                                } ${
                                  onInspectTribute
                                    ? 'cursor-pointer hover:border-[#FCA5A5] hover:text-[#F8FAFC] hover:bg-[#EF4444]/30'
                                    : ''
                                }`}
                              >
                                <Skull className="w-2.5 h-2.5 text-[#EF4444] shrink-0" />
                                <span className="truncate max-w-[84px]">{k.name}</span>
                              </button>
                            );
                          })}
                          {hiddenKills > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedKillRegions((prev) => ({
                                  ...prev,
                                  [reg.id]: true,
                                }));
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono text-[#FCA5A5] hover:underline cursor-pointer"
                            >
                              +{hiddenKills} more
                            </button>
                          )}
                          {isKillsExpanded && sectorKills.length > 4 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedKillRegions((prev) => ({
                                  ...prev,
                                  [reg.id]: false,
                                }));
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono text-[#94A3B8] hover:underline cursor-pointer"
                            >
                              Show less
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                  </div>
                </div>
              );
            })}

            {/* 5th Location for The Matrix: Zion (Real World) */}
            {isMatrixZionBiome && (
              <div
                className={`relative overflow-hidden text-left p-3 rounded-lg border transition-colors ${
                  zionSmithInfiltrator
                    ? 'bg-[#1D0F18]/90 border-[#EF4444]/75 shadow-[0_0_18px_rgba(239,68,68,0.22)]'
                    : zionTributes.length > 0
                    ? 'bg-[#0B1722]/95 border-[#38BDF8]/65 hover:border-[#7DD3FC]'
                    : 'bg-[#0C131A]/90 border-[#264663]/70 hover:border-[#38BDF8]/60'
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Radio className="w-3.5 h-3.5 shrink-0 text-[#38BDF8]" />
                      <span className="text-xs font-bold text-[#F8FAFC] truncate">
                        Zion (Real World)
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#38BDF8] shrink-0">
                      {zionTributes.length}
                    </span>
                  </div>

                  <div className="mt-0.5 text-[10px] text-[#7DD3FC]/75 truncate">
                    Subterranean human docklands · Unplugged Red Pills &amp; APU rigs (no Matrix physics)
                  </div>

                  {zionSmithInfiltrator && (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EF4444]/20 border border-[#EF4444]/60 text-[10px] font-mono font-bold text-[#FCA5A5]">
                      <Siren className="w-3 h-3 shrink-0" />
                      BREACH: Smith in Real World ({zionSmithInfiltrator.name})
                    </div>
                  )}

                  {zionTributes.length === 0 ? (
                    <div className="mt-2.5 text-[11px] text-[#64748B] italic">
                      No tributes currently jacked out to Zion.
                    </div>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(showAllTributes ? zionTributes : zionTributes.slice(0, COMPACT_TRIBUTE_LIMIT)).map((t) => {
                        const activeColor = t.teamColor ?? t.nameColor;
                        const isSmith = Boolean(t.matrixSmithInRealWorld);
                        return (
                          <span
                            key={t.id}
                            role={onInspectTribute ? 'button' : undefined}
                            tabIndex={onInspectTribute ? 0 : undefined}
                            title={`${t.name} (D${t.district}) · Unplugged in Zion (Real World)${isSmith ? ' · Agent Smith Infiltrator' : ''} — Click to inspect`}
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
                            className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] text-[#E6ECF2] transition-colors max-w-full ${
                              isSmith
                                ? 'border-[#EF4444]/75 bg-[#EF4444]/15'
                                : 'border-[#38BDF8]/45 bg-[#0F2233]/85'
                            } ${onInspectTribute ? 'hover:brightness-110 cursor-pointer' : ''}`}
                          >
                            <TributeAvatar
                              src={t.avatarUrl}
                              name={t.name}
                              nameColor={activeColor}
                              size="xs"
                              showFallback
                              className="!w-4 !h-4 !text-[8px]"
                            />
                            <span
                              className={`truncate font-semibold ${activeColor ? 'tribute-ink' : ''} ${
                                showAllTributes ? 'max-w-[140px]' : 'max-w-[92px]'
                              }`}
                              style={
                                activeColor
                                  ? (getTributeInkStyle(activeColor) as React.CSSProperties)
                                  : undefined
                              }
                            >
                              {t.name}
                            </span>
                            {isSmith && <Skull className="w-2.5 h-2.5 text-[#F87171] shrink-0" />}
                          </span>
                        );
                      })}
                      {!showAllTributes && zionTributes.length > COMPACT_TRIBUTE_LIMIT && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAllTributes(true);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[10px] font-mono font-semibold text-[#BAE6FD] hover:bg-[#38BDF8]/20 transition-colors cursor-pointer"
                        >
                          <Maximize2 className="w-2.5 h-2.5 shrink-0" />
                          +{zionTributes.length - COMPACT_TRIBUTE_LIMIT} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
