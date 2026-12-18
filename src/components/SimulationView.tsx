import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloudLightning,
  Crown,
  Eye,
  EyeOff,
  FastForward,
  Flame,
  Heart,
  Info,
  MapPin,
  Package,
  PawPrint,
  Radio,
  Search,
  Shield,
  SkipForward,
  Skull,
  Sparkles,
  Swords,
  UserX,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  GamemakerOverrides,
  LocationId,
  LogEntry,
  SimulationPage,
  StorylineArc,
  TributeSnapshot,
} from '../engine/types';
import { GamemakerAction } from '../engine/simulator';
import { getThemeLocationLabel } from '../engine/arenaThemes';
import { soundEngine } from '../engine/soundEffects';
import { formatNameList } from '../engine/weaponsAndText';
import { GamemakerPanel } from './GamemakerPanel';
import { LiveArenaMap } from './LiveArenaMap';
import { StorylinesPanel } from './StorylinesPanel';
import { PhaseBannerVisual } from './PhaseBannerVisual';
import { TributeAvatar } from './TributeAvatar';
import { TributeInspectorModal } from './TributeInspectorModal';
import {
  GLOW_PALETTE,
  PageDeathRevealMap,
  TributeGlowColor,
  buildPageDeathRevealMap,
  buildPageTributeGlowMap,
  formatGlowTooltip,
  getAvatarGlowPresentation,
  getCardGlowPresentation,
  getEntryGlowsForTribute,
  isTributeRevealedDeadAtEntry,
  resolveInvolvedTributesForEntry,
} from './tributeGlows';

function GlowColorIcon({
  color,
  className = 'w-3 h-3',
}: {
  color: TributeGlowColor;
  className?: string;
}) {
  const cls = `${className} shrink-0 ${GLOW_PALETTE[color].textClass}`;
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
  }
}

const LOCATION_ORDER: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

type CategoryFilter = 'all' | Exclude<LogEntry['category'], 'system'>;

const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'arena', label: 'Arena Event' },
  { id: 'combat', label: 'Combat' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'weather', label: 'Weather' },
  { id: 'romance', label: 'Romance' },
  { id: 'betrayal', label: 'Betrayal' },
  { id: 'gamemaker', label: 'Gamemaker' },
  { id: 'social', label: 'Alliance' },
  { id: 'medical', label: 'Medical' },
  { id: 'hazard', label: 'Hazard' },
  { id: 'supply', label: 'Supplies' },
  { id: 'sponsor', label: 'Sponsor' },
  { id: 'movement', label: 'Movement' },
];

const KEY_MOMENT_KEYWORDS =
  /\b(kill|killed|kills|slain|slays|dead|died|dies|death|perish|perished|fatally|bleed|bled|maul|mauled|torn|gored|detonat|landmine|poison|poisoned|betray|betrayed|betrayal|defect|defected|mutiny|ambush|ambushed|romance|romantic|kiss|kissed|seduc|affair|cheat|cheated|broke up|breakup|orgy|critical injur|severe wound|insanity|snapped|spotlight|parachute|blood moon|dire wolf|gamemaker|rule change|two-victor|feast|final event|countdown|gong|training score|interview|formed a team|alliance|joined team|merged|abandoned|spared|revenge|vengeance|fire storm|monkey mutt|acidic fog|tidal wave|dust storm|tornado|blizzard|wolf mutt|lizard mutt|barrier dome|flood|carnivorous bird|suicide|herpes|victor|solar flare|sinkhole|crevasse|strangler|arc storm|demolition|avalanche|monsoon|sandstorm|geyser|scorpion|chlorine|cryo|lightning|hypothermia)\b/i;

function isKeyMomentEntry(entry: LogEntry): boolean {
  if (entry.isRoutineSustenance) return false;
  if (
    entry.category === 'combat' ||
    entry.category === 'sponsor' ||
    entry.category === 'arena' ||
    entry.category === 'betrayal' ||
    entry.category === 'gamemaker'
  ) {
    return true;
  }
  if (entry.category === 'wildlife') {
    // Routine hunting has isRoutineSustenance=true (filtered above); dangerous predators & dire wolves stay visible
    return true;
  }
  if (entry.category === 'romance') {
    return true;
  }
  const text = entry.text;
  if (entry.category === 'weather') {
    return !/\b(clear skies|calm night|passes quietly|skies remain clear|dry breeze)\b/i.test(
      text
    );
  }
  if (entry.category === 'movement') {
    return KEY_MOMENT_KEYWORDS.test(text);
  }
  if (entry.category === 'supply') {
    return /\b(parachute|gamemaker|landmine|nightlock|feast|stolen|stole|sabotage|looted|venom|reinforced|cloak|tarp)\b/i.test(
      text
    );
  }
  if (entry.category === 'medical') {
    return /\b(died|dies|perish|succumb|critical|infection|herpes|snapped|insanity|suicide|poison|gamemaker|amputat|broken|blind|bleed|hypothermia)\b/i.test(
      text
    );
  }
  if (entry.category === 'hazard') {
    return !/\b(light rain|clear skies|calm night)\b/i.test(text);
  }
  if (entry.category === 'social') {
    return KEY_MOMENT_KEYWORDS.test(text);
  }
  return KEY_MOMENT_KEYWORDS.test(text);
}

interface SimulationViewProps {
  pages: SimulationPage[];
  currentIndex: number;
  hideRoutineSustenance: boolean;
  onToggleHideRoutineSustenance: () => void;
  keyMomentsOnly: boolean;
  onToggleKeyMomentsOnly: () => void;
  gamemakerModeEnabled?: boolean;
  gamemakerOverrides?: GamemakerOverrides;
  finalEventOccurred?: boolean;
  twoVictorRuleActive?: boolean;
  gamemakerTwoVictorOutcome?: 'honored' | 'revoked' | null;
  onGamemakerAction?: (action: GamemakerAction) => void;
  onOverrideTrainingScore?: (tributeId: string, newScore: number) => void;
  onPrevPage: () => void;
  onContinue: () => void;
  onSkipToNextMajor: () => void;
  onSimulateToEnd: () => void;
  onSelectPage: (index: number) => void;
}

function getCategoryLabel(cat: LogEntry['category']): string {
  switch (cat) {
    case 'arena':
      return 'Arena Event';
    case 'combat':
      return 'Combat';
    case 'wildlife':
      return 'Wildlife';
    case 'weather':
      return 'Weather';
    case 'romance':
      return 'Romance';
    case 'betrayal':
      return 'Betrayal';
    case 'gamemaker':
      return 'Gamemaker';
    case 'movement':
      return 'Movement';
    case 'supply':
      return 'Supplies';
    case 'social':
      return 'Alliance';
    case 'hazard':
      return 'Hazard';
    case 'medical':
      return 'Medical';
    case 'sponsor':
      return 'Sponsor';
    default:
      return 'System';
  }
}

function CategoryIcon({
  cat,
  isNegativeSpotlight = false,
  isVictorAnnouncement = false,
}: {
  cat: LogEntry['category'];
  isNegativeSpotlight?: boolean;
  isVictorAnnouncement?: boolean;
}) {
  const cls = 'w-4 h-4 shrink-0';
  if (isVictorAnnouncement) {
    return <Crown className={`${cls} text-[#FACC15]`} />;
  }
  switch (cat) {
    case 'arena':
      return <Flame className={`${cls} text-[#F97316]`} />;
    case 'combat':
      return <Swords className={`${cls} text-[#EF4444]`} />;
    case 'wildlife':
      return <PawPrint className={`${cls} text-[#A3E635]`} />;
    case 'weather':
      return <CloudLightning className={`${cls} text-[#60A5FA]`} />;
    case 'romance':
      return <Heart className={`${cls} text-[#F472B6]`} />;
    case 'betrayal':
      return <UserX className={`${cls} text-[#A855F7]`} />;
    case 'gamemaker':
      return <Radio className={`${cls} text-[#F59E0B]`} />;
    case 'movement':
      return <Wind className={`${cls} text-[#94A3B8]`} />;
    case 'supply':
      return <Package className={`${cls} text-[#D4AF37]`} />;
    case 'social':
      return <Users className={`${cls} text-[#34D399]`} />;
    case 'hazard':
      return <AlertTriangle className={`${cls} text-[#F59E0B]`} />;
    case 'medical':
      return <Skull className={`${cls} text-[#FB7185]`} />;
    case 'sponsor':
      return (
        <Sparkles
          className={`${cls} ${isNegativeSpotlight ? 'text-[#EF4444]' : 'text-[#38BDF8]'}`}
        />
      );
    default:
      return <Shield className={`${cls} text-[#94A3B8]`} />;
  }
}

function LogEntryRow({
  entry,
  page,
  roster,
  rosterById,
  sortedRosterByLongestName,
  deathMap,
  highlighted = false,
  onInspectTribute,
}: {
  entry: LogEntry;
  page: SimulationPage;
  roster: TributeSnapshot[];
  rosterById: Map<string, TributeSnapshot>;
  sortedRosterByLongestName: TributeSnapshot[];
  deathMap: PageDeathRevealMap;
  highlighted?: boolean;
  onInspectTribute?: (tributeId: string) => void;
}) {
  const involvedTributes = resolveInvolvedTributesForEntry(
    entry,
    roster,
    rosterById,
    sortedRosterByLongestName
  );
  const isVictorAnnouncement = Boolean(
    entry.victorIds && entry.victorIds.length > 0
  );

  return (
    <div
      className={`py-3.5 first:pt-1 last:pb-1 flex gap-3.5 transition-colors ${
        isVictorAnnouncement
          ? 'bg-[#FACC15]/[0.08] border-l-2 border-[#FACC15] -mx-3 px-3 rounded-r-lg'
          : highlighted
          ? 'bg-[#D4AF37]/10 -mx-3 px-3 rounded-lg'
          : ''
      }`}
    >
      <div className="mt-0.5">
        <CategoryIcon
          cat={entry.category}
          isNegativeSpotlight={Boolean(entry.isNegativeSpotlight)}
          isVictorAnnouncement={isVictorAnnouncement}
        />
      </div>
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="text-xs text-[#94A3B8] flex items-center gap-2">
          <span>
            {isVictorAnnouncement
              ? 'Victor Crowning'
              : getCategoryLabel(entry.category)}
          </span>
          {isVictorAnnouncement && (
            <span className="text-[#FDE047] font-semibold">· Official Broadcast</span>
          )}
          {highlighted && (
            <span className="text-[#D4AF37] font-semibold">· Spotlight</span>
          )}
        </div>
        <p
          className={`text-sm sm:text-[15px] leading-relaxed ${
            isVictorAnnouncement
              ? 'text-[#FEF9C3] font-semibold'
              : 'text-[#E6ECF2]'
          }`}
        >
          {entry.text}
        </p>
        {involvedTributes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {involvedTributes.map((t) => {
              const revealedDead = isTributeRevealedDeadAtEntry(
                t,
                entry.id,
                deathMap
              );
              const glowColors = getEntryGlowsForTribute(
                entry,
                t.id,
                page,
                deathMap
              );
              const cardGlow = getCardGlowPresentation(glowColors, {
                neutralClass: revealedDead
                  ? 'border-[#2A3441]/60 bg-[#0F1419]/65 hover:border-[#475569]'
                  : 'border-[#2A3441]/80 bg-[#131920]/80 hover:border-[#D4AF37]/60',
              });
              const avatarGlow = getAvatarGlowPresentation(glowColors);
              const tooltip = formatGlowTooltip(
                t.name,
                t.district,
                glowColors,
                revealedDead
              );

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onInspectTribute?.(t.id)}
                  title={tooltip}
                  style={cardGlow.style}
                  className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                    revealedDead ? 'text-[#94A3B8]' : 'text-[#E6ECF2]'
                  } ${cardGlow.className}`}
                >
                  <TributeAvatar
                    src={t.avatarUrl}
                    name={t.name}
                    size="xs"
                    grayscale={revealedDead}
                    showFallback
                    style={avatarGlow.style}
                    className={`!w-5 !h-5 !text-[8px] ${avatarGlow.className}`}
                  />
                  <span
                    className={`truncate max-w-[116px] ${
                      revealedDead ? 'line-through opacity-80' : ''
                    }`}
                  >
                    {t.name}
                  </span>
                  <span className="text-[10px] font-mono text-[#94A3B8]">
                    D{t.district}
                  </span>
                  {revealedDead && !glowColors.includes('death') && (
                    <Skull
                      className="w-2.5 h-2.5 text-[#64748B] shrink-0"
                      aria-label="Deceased"
                    />
                  )}
                  {glowColors.map((c) => (
                    <GlowColorIcon key={c} color={c} className="w-2.5 h-2.5" />
                  ))}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  pages,
  currentIndex,
  hideRoutineSustenance,
  onToggleHideRoutineSustenance,
  keyMomentsOnly,
  onToggleKeyMomentsOnly,
  gamemakerModeEnabled = false,
  gamemakerOverrides,
  finalEventOccurred = false,
  twoVictorRuleActive = false,
  gamemakerTwoVictorOutcome = null,
  onGamemakerAction,
  onOverrideTrainingScore,
  onPrevPage,
  onContinue,
  onSkipToNextMajor,
  onSimulateToEnd,
  onSelectPage,
}) => {
  const [standingsOpen, setStandingsOpen] = useState(false);
  const [hideDeadTributes, setHideDeadTributes] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightTributeId, setSpotlightTributeId] = useState<string>('');
  const [spotlightMode, setSpotlightMode] = useState<'filter' | 'highlight'>('filter');
  const [selectedRegion, setSelectedRegion] = useState<LocationId | 'all'>('all');
  const [inspectedTributeId, setInspectedTributeId] = useState<string | null>(null);
  const [gamemakerPanelOpen, setGamemakerPanelOpen] = useState(false);
  const [chronicleTab, setChronicleTab] = useState<'chronicle' | 'storylines'>('chronicle');
  const [focusedStoryline, setFocusedStoryline] = useState<StorylineArc | null>(null);
  const lastPlayedPageIdRef = useRef<string | null>(null);

  const page = pages[currentIndex];
  const storylines = page.storylinesSnapshot ?? [];
  const activeStorylineCount = useMemo(
    () =>
      storylines.filter(
        (s) => s.status === 'active' || s.status === 'escalating'
      ).length,
    [storylines]
  );
  const liveFocusedStoryline = useMemo(() => {
    if (!focusedStoryline) return null;
    return storylines.find((s) => s.id === focusedStoryline.id) ?? focusedStoryline;
  }, [focusedStoryline, storylines]);
  const aliveCount = page.rosterSnapshot.filter((r) => r.alive).length;
  const deadCount = page.rosterSnapshot.length - aliveCount;
  const visibleStandings = hideDeadTributes
    ? page.rosterSnapshot.filter((r) => r.alive)
    : page.rosterSnapshot;

  // Contextual Sound Effects on phase transition
  useEffect(() => {
    if (!page || lastPlayedPageIdRef.current === page.id) return;
    lastPlayedPageIdRef.current = page.id;

    // Immediately silence any in-progress cannon sequence from a Fallen Tributes page
    soundEngine.stopCannons();

    const hasGamemakerAnnouncement = page.entries.some(
      (e) =>
        e.category === 'gamemaker' &&
        /\b(capitol bounty declared|capitol decree|capitol tracker sweep|gamemaker announcement|gamemakers announce|rule change|two-victor|two victors|revok|rescind|loudspeakers|broadcast)\b/i.test(
          e.text
        )
    );

    if (page.activeWeather?.isBloodMoon) {
      soundEngine.play('blood_moon');
      if (hasGamemakerAnnouncement) {
        soundEngine.play('announcement');
      }
      return;
    }
    if (page.kind === 'fallen') {
      const count = page.fallenThisCycle?.length ?? 0;
      if (count > 0) {
        soundEngine.play('cannon', count);
      } else {
        soundEngine.play('tick');
      }
      return;
    }
    if (page.kind === 'bloodbath') {
      soundEngine.play('horn');
      return;
    }
    if (page.kind === 'event' || page.kind === 'final_event') {
      if (page.title.toLowerCase().includes('feast')) {
        soundEngine.play('horn');
      } else {
        soundEngine.play('event_alarm');
      }
      if (hasGamemakerAnnouncement) {
        soundEngine.play('announcement');
      }
      return;
    }
    if (page.kind === 'training') {
      soundEngine.play('spotlight');
      return;
    }
    if (hasGamemakerAnnouncement) {
      soundEngine.play('announcement');
      return;
    }
    const hasSpotlightOrParachute = page.entries.some(
      (e) =>
        e.category === 'sponsor' ||
        e.text.toLowerCase().includes('capitol spotlight')
    );
    if (hasSpotlightOrParachute) {
      soundEngine.play('spotlight');
    } else {
      soundEngine.play('tick');
    }
  }, [page]);

  // Faint Web Audio ambient loop synced to biome, day/night, weather, and active arena events
  useEffect(() => {
    if (!page) {
      soundEngine.stopAmbient();
      return;
    }
    soundEngine.setAmbientContext({
      pageKind: page.kind,
      arenaThemeId: page.arenaThemeId,
      activeWeather: page.activeWeather,
    });
  }, [page]);

  useEffect(() => {
    return () => {
      soundEngine.stopAmbient();
      soundEngine.stopCannons();
    };
  }, []);

  const queuedOverrideCount =
    (gamemakerOverrides?.forceWeather ? 1 : 0) +
    (gamemakerOverrides?.forceArenaEvent ? 1 : 0) +
    (gamemakerOverrides?.forceFinalEvent ? 1 : 0) +
    (gamemakerOverrides?.queueTwoVictorRule ? 1 : 0);

  const prevPage = currentIndex > 0 ? pages[currentIndex - 1] : undefined;

  const rosterById = useMemo(
    () => new Map(page.rosterSnapshot.map((r) => [r.id, r])),
    [page.rosterSnapshot]
  );

  const sortedRosterByLongestName = useMemo(
    () => [...page.rosterSnapshot].sort((a, b) => b.name.length - a.name.length),
    [page.rosterSnapshot]
  );

  const deathRevealMap = useMemo(
    () => buildPageDeathRevealMap(page, prevPage, rosterById),
    [page, prevPage, rosterById]
  );

  const pageTributeGlowsById = useMemo(
    () => buildPageTributeGlowMap(page, rosterById, deathRevealMap),
    [page, rosterById, deathRevealMap]
  );

  const spotlightTribute: TributeSnapshot | null = spotlightTributeId
    ? rosterById.get(spotlightTributeId) ?? null
    : null;
  const inspectedTribute: TributeSnapshot | null = inspectedTributeId
    ? rosterById.get(inspectedTributeId) ?? null
    : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSpotlight = (entry: LogEntry): boolean => {
    if (!spotlightTribute) return false;
    if (entry.involvedIds?.includes(spotlightTribute.id)) return true;
    return entry.text.toLowerCase().includes(spotlightTribute.name.toLowerCase());
  };

  const matchesFocusedStoryline = (entry: LogEntry): boolean => {
    if (!liveFocusedStoryline) return true;
    const idSet = new Set(liveFocusedStoryline.tributeIds);
    if (entry.involvedIds?.some((id) => idSet.has(id))) return true;
    const lowerText = entry.text.toLowerCase();
    return liveFocusedStoryline.tributeNames.some((name) =>
      lowerText.includes(name.toLowerCase())
    );
  };

  const isEntryVisible = (entry: LogEntry): boolean => {
    if (keyMomentsOnly && !isKeyMomentEntry(entry)) return false;
    if (hideRoutineSustenance && entry.isRoutineSustenance) return false;
    if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
    if (normalizedQuery && !entry.text.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    if (spotlightTribute && spotlightMode === 'filter' && !matchesSpotlight(entry)) {
      return false;
    }
    if (liveFocusedStoryline && !matchesFocusedStoryline(entry)) {
      return false;
    }
    return true;
  };

  const hasActiveFilters =
    categoryFilter !== 'all' ||
    normalizedQuery.length > 0 ||
    Boolean(spotlightTribute) ||
    Boolean(liveFocusedStoryline) ||
    selectedRegion !== 'all';

  const clearAllFilters = () => {
    setCategoryFilter('all');
    setSearchQuery('');
    setSpotlightTributeId('');
    setFocusedStoryline(null);
    setSelectedRegion('all');
  };

  const hasLocationSections =
    (page.kind === 'day' || page.kind === 'night') &&
    Array.isArray(page.locationSections);

  const visibleIntroEntries = (page.introEntries ?? []).filter(isEntryVisible);
  const visibleLocationSections = (page.locationSections ?? [])
    .filter((sec) => selectedRegion === 'all' || sec.location === selectedRegion)
    .map((sec) => ({
      location: sec.location,
      entries: sec.entries.filter(isEntryVisible),
    }))
    .filter((sec) => sec.entries.length > 0);
  const visibleOutroEntries = (page.outroEntries ?? []).filter(isEntryVisible);
  const visibleFlatEntries = page.entries.filter(isEntryVisible);

  const visibleCount = hasLocationSections
    ? visibleIntroEntries.length +
      visibleLocationSections.reduce((sum, s) => sum + s.entries.length, 0) +
      visibleOutroEntries.length
    : visibleFlatEntries.length;
  const hiddenCount = Math.max(0, page.entries.length - visibleCount);

  return (
    <div className="space-y-6">
      {/* Phase Header Banner */}
      <section className="relative rounded-xl overflow-hidden border border-[#2A3441] bg-[#181F26]">
        <div className="relative h-44 sm:h-52 w-full">
          <PhaseBannerVisual page={page} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1419] via-[#0F1419]/70 to-[#0F1419]/25" />

          <div className="phase-banner-hero-text absolute inset-0 flex flex-col justify-end p-6">
            <div className="text-xs text-[#D4AF37] font-medium mb-1 font-mono tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>Page {currentIndex + 1} · {aliveCount} of {page.rosterSnapshot.length} Tributes Remaining</span>
              {page.isFullVictorQuell && (
                <span className="inline-flex items-center gap-1 text-[#FDE68A] font-sans font-semibold">
                  <span aria-hidden="true">·</span>
                  <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                  All-Star Victor Quell
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              {page.title}
            </h1>
            <p className="text-sm text-[#CBD5E1] mt-1">{page.subtitle}</p>
          </div>
        </div>

        {/* Timeline Controls */}
        <div className="px-6 py-3.5 bg-[#181F26] border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onPrevPage}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <select
              aria-label="Jump to visited phase"
              value={currentIndex}
              onChange={(e) => onSelectPage(Number(e.target.value))}
              className="px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37] max-w-[220px]"
            >
              {pages.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {idx + 1}. {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {gamemakerModeEnabled && onGamemakerAction && (
              <button
                type="button"
                onClick={() => setGamemakerPanelOpen(true)}
                title="Open Head Gamemaker Console to control weather, events, and drops"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#FDE68A] bg-[#F59E0B]/15 border border-[#F59E0B]/60 rounded-lg hover:bg-[#F59E0B]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Gamemaker</span>
                {queuedOverrideCount > 0 && (
                  <span className="font-mono tabular-nums text-[11px] text-[#F59E0B]">
                    ({queuedOverrideCount})
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onSkipToNextMajor}
              title="Advance automatically to the next phase with a death, Blood Moon, or arena event"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5 text-[#D4AF37]" />
              Next Death / Event
            </button>

            <button
              type="button"
              onClick={onSimulateToEnd}
              title="Simulate all remaining phases directly to Final Results"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-[#D4AF37]" />
              Simulate to End
            </button>

            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Live Arena Map Widget (shown on active arena pages) */}
      {page.kind !== 'fallen' && page.kind !== 'training' && (
        <LiveArenaMap
          roster={page.rosterSnapshot}
          teams={page.teamsSnapshot ?? []}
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
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
          tributeGlowsById={pageTributeGlowsById}
          onInspectTribute={setInspectedTributeId}
        />
      )}

      {/* Pre-Game Training & Capitol Interviews Scoreboard */}
      {page.kind === 'training' &&
        page.trainingScores &&
        page.trainingScores.length > 0 && (
          <section className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#D4AF37]" />
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Official Gamemaker Training Scores
                </h2>
              </div>
              <span className="text-xs text-[#94A3B8]">
                High scores and standout interviews grant starting Capitol sponsor popularity
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5">
              {page.trainingScores.map((entry) => {
                const snap = rosterById.get(entry.tributeId);
                return (
                  <button
                    key={entry.tributeId}
                    type="button"
                    onClick={() => setInspectedTributeId(entry.tributeId)}
                    className="text-left p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/60 transition-colors cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <TributeAvatar
                          src={snap?.avatarUrl}
                          name={entry.name}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F8FAFC] truncate flex items-center gap-1.5">
                            <span className="truncate">{entry.name}</span>
                            {(snap?.pastWins ?? 0) > 0 && (
                              <span
                                className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#F5D76E] shrink-0"
                                title={`Past Victor (${snap?.pastWins} prior win${snap?.pastWins === 1 ? '' : 's'})`}
                              >
                                <Crown className="w-3 h-3 text-[#D4AF37]" />
                                {snap?.pastWins}x
                              </span>
                            )}
                            {(snap?.victorQuellWins ?? 0) > 0 && (
                              <span
                                className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#FDBA74] shrink-0"
                                title={`Victor Quell Champion (${snap?.victorQuellWins} Quell win${snap?.victorQuellWins === 1 ? '' : 's'})`}
                              >
                                <Flame className="w-3 h-3 text-[#FB923C]" />
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#94A3B8] font-mono tabular-nums">
                            District {entry.district}
                            {entry.popularityDelta > 0 ? (
                              <span className="text-[#D4AF37]">
                                {` · +${entry.popularityDelta} Pop`}
                              </span>
                            ) : entry.popularityDelta < 0 ? (
                              <span className="text-[#F87171]">
                                {` · ${entry.popularityDelta} Pop`}
                              </span>
                            ) : (
                              ''
                            )}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`px-2.5 py-1 rounded-md font-mono tabular-nums text-sm font-bold border ${
                          entry.score >= 10
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                            : entry.score >= 7
                            ? 'bg-[#38BDF8]/10 border-[#38BDF8]/40 text-[#7DD3FC]'
                            : entry.score <= 3
                            ? 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#FCA5A5]'
                            : 'bg-[#181F26] border-[#2A3441] text-[#CBD5E1]'
                        }`}
                      >
                        {entry.score}/12
                      </div>
                    </div>
                    <p className="text-[11px] text-[#CBD5E1] leading-snug">
                      {entry.showcasePerformance ?? entry.interviewHighlight}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

      {/* Fallen Page Special View */}
      {page.kind === 'fallen' ? (
        <div className="space-y-6">
          <section className="bg-[#181F26] border border-[#2A3441] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                {(page.fallenThisCycle?.length ?? 0) === 1
                  ? '1 cannon shot is heard in the distance.'
                  : `${page.fallenThisCycle?.length ?? 0} cannon shots are heard in the distance.`}
              </h2>
              <p className="text-sm text-[#94A3B8] mt-1">
                Fallen tributes from Day {page.dayNumber}, Night {page.dayNumber}, and any arena events during this cycle.
              </p>
            </div>

            {page.fallenThisCycle && page.fallenThisCycle.length > 0 ? (
              <div className="divide-y divide-[#2A3441] border-t border-[#2A3441]">
                {page.fallenThisCycle.map((d) => (
                  <div
                    key={d.tributeId}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <TributeAvatar
                        src={d.avatarUrl ?? rosterById.get(d.tributeId)?.avatarUrl}
                        name={d.name}
                        size="sm"
                        grayscale
                      />
                      <div>
                        <button
                          type="button"
                          onClick={() => setInspectedTributeId(d.tributeId)}
                          className="text-sm font-semibold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors cursor-pointer"
                        >
                          {d.name}
                        </button>
                        <span className="text-xs text-[#94A3B8] ml-2">
                          District {d.district} · {d.phaseLabel}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-[#EF4444]">
                      Cause of death: {d.causeOfDeath}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#CBD5E1] py-3 border-t border-[#2A3441]">
                No tributes died during this day and night cycle.
              </p>
            )}

            {page.entries.length > 0 && (
              <div className="pt-4 border-t border-[#2A3441] divide-y divide-[#2A3441]">
                {page.entries.map((entry) => (
                  <LogEntryRow
                    key={entry.id}
                    entry={entry}
                    page={page}
                    roster={page.rosterSnapshot}
                    rosterById={rosterById}
                    sortedRosterByLongestName={sortedRosterByLongestName}
                    deathMap={deathRevealMap}
                    onInspectTribute={setInspectedTributeId}
                  />
                ))}
              </div>
            )}
          </section>

          {/* District Status & Kills Chart */}
          <section className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#F8FAFC]">
                Tribute Status &amp; Kill Standings
              </h3>
              <span className="text-xs text-[#94A3B8]">Click any tribute to inspect</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#2A3441] text-xs text-[#94A3B8]">
                    <th className="py-3 px-6 font-medium">District</th>
                    <th className="py-3 px-4 font-medium">Tribute</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Kills</th>
                    <th className="py-3 px-6 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A3441]">
                  {page.rosterSnapshot.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setInspectedTributeId(r.id)}
                      className={`cursor-pointer hover:bg-[#0F1419]/60 transition-colors ${
                        r.alive ? 'text-[#E6ECF2]' : 'text-[#64748B]'
                      }`}
                    >
                      <td className="py-3 px-6 font-mono tabular-nums text-xs">
                        District {r.district}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        <div className="flex items-center gap-2">
                          <TributeAvatar
                            src={r.avatarUrl}
                            name={r.name}
                            size="xs"
                            grayscale={!r.alive}
                          />
                          <span className="hover:text-[#D4AF37]">{r.name}</span>
                          {(r.pastWins ?? 0) > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#F5D76E]"
                              title={`Past Victor (${r.pastWins} prior win${r.pastWins === 1 ? '' : 's'})`}
                            >
                              <Crown className="w-3 h-3 text-[#D4AF37]" />
                              {r.pastWins}x
                            </span>
                          )}
                          {(r.victorQuellWins ?? 0) > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#FDBA74]"
                              title={`Victor Quell Champion (${r.victorQuellWins} Quell win${r.victorQuellWins === 1 ? '' : 's'})`}
                            >
                              <Flame className="w-3 h-3 text-[#FB923C]" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            r.alive
                              ? 'text-[#10B981] font-medium'
                              : 'text-[#EF4444] font-medium'
                          }
                        >
                          {r.alive ? 'Alive' : 'Deceased'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right">
                        {r.kills}
                      </td>
                      <td className="py-3 px-6 text-xs">
                        {r.alive
                          ? `${getThemeLocationLabel(page.arenaThemeId, r.location)} · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}${r.armorName !== 'None' ? ` · ${r.armorName}` : ''}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.injuryCount > 0 ? ` · ${r.injuryCount} critical ${r.injuryCount === 1 ? 'injury' : 'injuries'}${r.injuryLabels.length > 0 ? ` (${r.injuryLabels.join(', ')})` : ''}` : ''}`
                          : r.causeOfDeath ?? 'Deceased'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        /* Normal Event / Day / Night / Bloodbath Chronicle + Sidebar Standings */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Chronicle Log & Live Storylines */}
          <section className="lg:col-span-2 bg-[#181F26] border border-[#2A3441] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2A3441]">
              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="tablist"
                  aria-label="Arena Chronicle Views"
                  className="inline-flex items-center rounded-lg border border-[#2A3441] bg-[#0F1419] p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chronicleTab === 'chronicle'}
                    onClick={() => setChronicleTab('chronicle')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      chronicleTab === 'chronicle'
                        ? 'bg-[#D4AF37] text-[#0F1419]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Arena Chronicle
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chronicleTab === 'storylines'}
                    onClick={() => setChronicleTab('storylines')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      chronicleTab === 'storylines'
                        ? 'bg-[#D4AF37] text-[#0F1419]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Storylines</span>
                    {storylines.length > 0 && (
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          chronicleTab === 'storylines'
                            ? 'text-[#0F1419]/80'
                            : activeStorylineCount > 0
                            ? 'text-[#F5D76E]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        · {activeStorylineCount > 0 ? activeStorylineCount : storylines.length}
                      </span>
                    )}
                  </button>
                </div>

                {chronicleTab === 'chronicle' && (
                  <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                    {visibleCount} {visibleCount === 1 ? 'event' : 'events'}
                    {hiddenCount > 0 ? ` · ${hiddenCount} hidden` : ''}
                  </span>
                )}
              </div>

              {chronicleTab === 'chronicle' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleHideRoutineSustenance}
                    aria-pressed={hideRoutineSustenance}
                    title="Hide routine messages about hunting for food/water, purifying supplies, eating/drinking, and rationing"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hideRoutineSustenance
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {hideRoutineSustenance ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    {hideRoutineSustenance ? 'Food & Water Hidden' : 'Hide Food & Water'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleKeyMomentsOnly}
                    aria-pressed={keyMomentsOnly}
                    title="Show only deaths, combat, betrayals, romances, spotlights, arena events, and Blood Moons"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      keyMomentsOnly
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    {keyMomentsOnly ? 'Key Moments Active' : 'Key Moments Only'}
                  </button>
                </div>
              )}
            </div>

            {chronicleTab === 'storylines' ? (
              <StorylinesPanel
                storylines={storylines}
                rosterById={rosterById}
                onInspectTribute={setInspectedTributeId}
                onFocusStoryline={(arc) => {
                  setFocusedStoryline(arc);
                  setChronicleTab('chronicle');
                }}
              />
            ) : (
              <>
                {liveFocusedStoryline && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-xs">
                    <div className="min-w-0">
                      <span className="text-[#F5D76E] font-semibold">
                        Focused Storyline: {liveFocusedStoryline.title}
                      </span>
                      <span className="text-[#CBD5E1] ml-2">
                        ({liveFocusedStoryline.tributeNames.join(', ')})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setChronicleTab('storylines')}
                        className="text-[#CBD5E1] hover:text-[#F8FAFC] hover:underline font-medium whitespace-nowrap cursor-pointer"
                      >
                        Back to Storylines
                      </button>
                      <button
                        type="button"
                        onClick={() => setFocusedStoryline(null)}
                        className="text-[#F5D76E] hover:underline font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Clear Focus
                      </button>
                    </div>
                  </div>
                )}

            {/* Log Filter Bar: Search + Tribute Spotlight + Category Chips */}
            <div className="space-y-3 pb-3 border-b border-[#2A3441]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Search input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chronicle by name or keyword..."
                    className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Tribute Spotlight Selector */}
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Spotlight a tribute in the log"
                    value={spotlightTributeId}
                    onChange={(e) => setSpotlightTributeId(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="">Tribute Spotlight: All Tributes</option>
                    {page.rosterSnapshot.map((t) => (
                      <option key={t.id} value={t.id}>
                        D{t.district} · {t.name} {t.alive ? '' : '(Deceased)'}
                      </option>
                    ))}
                  </select>
                  {spotlightTribute && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightMode((m) => (m === 'filter' ? 'highlight' : 'filter'))
                        }
                        className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#F5D76E] whitespace-nowrap shrink-0 cursor-pointer"
                        title="Toggle between filtering to only this tribute or highlighting their entries in context"
                      >
                        {spotlightMode === 'filter' ? 'Filter' : 'Highlight'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedTributeId(spotlightTribute.id)}
                        className="p-1.5 rounded-lg border border-[#2A3441] bg-[#0F1419] text-[#CBD5E1] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 shrink-0 cursor-pointer"
                        title={`Inspect ${spotlightTribute.name}`}
                        aria-label={`Inspect ${spotlightTribute.name}`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Category Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {CATEGORY_FILTERS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      aria-pressed={categoryFilter === cat.id}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        categoryFilter === cat.id
                          ? 'bg-[#D4AF37] text-[#0F1419] border-[#D4AF37] font-semibold'
                          : 'bg-[#0F1419] text-[#94A3B8] border-[#2A3441] hover:text-[#F8FAFC] hover:border-[#475569]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-medium text-[#D4AF37] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {page.entries.length === 0 ? (
              <p className="text-sm text-[#94A3B8] py-4">
                The arena remains quiet throughout this phase.
              </p>
            ) : visibleCount === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm text-[#94A3B8]">
                  No log entries match your current filter settings.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-medium text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    Reset all log filters
                  </button>
                )}
              </div>
            ) : hasLocationSections ? (
              <div className="space-y-5">
                {visibleIntroEntries.length > 0 && (
                  <div className="divide-y divide-[#2A3441] pb-2 border-b border-[#2A3441]">
                    {visibleIntroEntries.map((entry) => (
                      <LogEntryRow
                        key={entry.id}
                        entry={entry}
                        page={page}
                        roster={page.rosterSnapshot}
                        rosterById={rosterById}
                        sortedRosterByLongestName={sortedRosterByLongestName}
                        deathMap={deathRevealMap}
                        onInspectTribute={setInspectedTributeId}
                        highlighted={
                          Boolean(spotlightTribute) &&
                          spotlightMode === 'highlight' &&
                          matchesSpotlight(entry)
                        }
                      />
                    ))}
                  </div>
                )}

                {visibleLocationSections.map((section) => (
                  <div
                    key={section.location}
                    className="rounded-lg border border-[#2A3441] bg-[#0F1419]/60 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-[#131920] border-b border-[#2A3441] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        <h3 className="text-sm font-bold text-[#F8FAFC]">
                          {getThemeLocationLabel(page.arenaThemeId, section.location)}
                        </h3>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                        {section.entries.length}{' '}
                        {section.entries.length === 1 ? 'event' : 'events'}
                      </span>
                    </div>
                    <div className="px-4 py-2 divide-y divide-[#2A3441]">
                      {section.entries.map((entry) => (
                        <LogEntryRow
                          key={entry.id}
                          entry={entry}
                          page={page}
                          roster={page.rosterSnapshot}
                          rosterById={rosterById}
                          sortedRosterByLongestName={sortedRosterByLongestName}
                          deathMap={deathRevealMap}
                          onInspectTribute={setInspectedTributeId}
                          highlighted={
                            Boolean(spotlightTribute) &&
                            spotlightMode === 'highlight' &&
                            matchesSpotlight(entry)
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}

                {visibleOutroEntries.length > 0 && (
                  <div className="divide-y divide-[#2A3441] pt-2 border-t border-[#2A3441]">
                    {visibleOutroEntries.map((entry) => (
                      <LogEntryRow
                        key={entry.id}
                        entry={entry}
                        page={page}
                        roster={page.rosterSnapshot}
                        rosterById={rosterById}
                        sortedRosterByLongestName={sortedRosterByLongestName}
                        deathMap={deathRevealMap}
                        onInspectTribute={setInspectedTributeId}
                        highlighted={
                          Boolean(spotlightTribute) &&
                          spotlightMode === 'highlight' &&
                          matchesSpotlight(entry)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#2A3441]">
                {visibleFlatEntries.map((entry) => (
                  <LogEntryRow
                    key={entry.id}
                    entry={entry}
                    page={page}
                    roster={page.rosterSnapshot}
                    rosterById={rosterById}
                    sortedRosterByLongestName={sortedRosterByLongestName}
                    deathMap={deathRevealMap}
                    onInspectTribute={setInspectedTributeId}
                    highlighted={
                      Boolean(spotlightTribute) &&
                      spotlightMode === 'highlight' &&
                      matchesSpotlight(entry)
                    }
                  />
                ))}
              </div>
            )}
              </>
            )}
          </section>

          {/* Compact Standings Snapshot (Hidden by default to prevent spoilers) */}
          <aside className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setStandingsOpen((v) => !v)}
              aria-expanded={standingsOpen}
              className={`w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#1E2730] transition-colors cursor-pointer ${
                standingsOpen ? 'border-b border-[#2A3441]' : ''
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Arena Standings
                </h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {standingsOpen
                    ? 'Click any tribute to spotlight or inspect full dossier'
                    : 'Hidden by default to avoid spoilers'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {standingsOpen && (
                  <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                    {aliveCount} Alive
                  </span>
                )}
                {standingsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#CBD5E1]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#CBD5E1]" />
                )}
              </div>
            </button>

            {standingsOpen && (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2A3441]">
                  <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                    {visibleStandings.length} shown
                    {hideDeadTributes && deadCount > 0 ? ` · ${deadCount} hidden` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHideDeadTributes((v) => !v)}
                    aria-pressed={hideDeadTributes}
                    title="Hide deceased tributes from Arena Standings"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hideDeadTributes
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {hideDeadTributes ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    {hideDeadTributes ? 'Dead Hidden' : 'Hide Dead'}
                  </button>
                </div>

                {visibleStandings.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-2">
                    No living tributes remaining.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
                    {visibleStandings.map((r) => {
                      const isSpotlit = spotlightTributeId === r.id;
                      const glowColors = pageTributeGlowsById.get(r.id) ?? [];
                      const cardGlow = getCardGlowPresentation(glowColors, {
                        neutralClass: 'border-[#2A3441]/60 bg-[#0F1419]/45',
                      });
                      const avatarGlow = getAvatarGlowPresentation(glowColors);
                      const cardTooltip = formatGlowTooltip(
                        r.name,
                        r.district,
                        glowColors,
                        !r.alive
                      );
                      return (
                        <div
                          key={r.id}
                          title={cardTooltip}
                          style={cardGlow.style}
                          className={`p-2 rounded-lg border flex items-start justify-between gap-2 text-xs transition-colors ${
                            r.alive ? 'text-[#E6ECF2]' : 'text-[#64748B]'
                          } ${cardGlow.className} ${
                            isSpotlit
                              ? 'ring-1 ring-[#D4AF37]'
                              : ''
                          }`}
                        >
                          <div className="min-w-0 flex items-start gap-2 flex-1">
                            <TributeAvatar
                              src={r.avatarUrl}
                              name={r.name}
                              size="xs"
                              grayscale={!r.alive}
                              showFallback
                              style={avatarGlow.style}
                              className={`mt-0.5 ${avatarGlow.className}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSpotlightTributeId((cur) => (cur === r.id ? '' : r.id))
                                  }
                                  className={`font-semibold truncate text-left hover:text-[#D4AF37] transition-colors cursor-pointer ${
                                    isSpotlit ? 'text-[#D4AF37]' : ''
                                  }`}
                                  title="Click to spotlight in chronicle"
                                >
                                  D{r.district} · {r.name}
                                </button>
                                {glowColors.map((c) => (
                                  <span
                                    key={c}
                                    title={GLOW_PALETTE[c].label}
                                    className="inline-flex items-center shrink-0"
                                  >
                                    <GlowColorIcon color={c} className="w-3 h-3" />
                                  </span>
                                ))}
                                {(r.pastWins ?? 0) > 0 && (
                                  <span
                                    className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#F5D76E] shrink-0"
                                    title={`Past Victor (${r.pastWins} prior win${r.pastWins === 1 ? '' : 's'})`}
                                  >
                                    <Crown className="w-3 h-3 text-[#D4AF37]" />
                                    {r.pastWins}x
                                  </span>
                                )}
                                {(r.victorQuellWins ?? 0) > 0 && (
                                  <span
                                    className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#FDBA74] shrink-0"
                                    title={`Victor Quell Champion (${r.victorQuellWins} Quell win${r.victorQuellWins === 1 ? '' : 's'})`}
                                  >
                                    <Flame className="w-3 h-3 text-[#FB923C]" />
                                  </span>
                                )}
                                {r.alive && r.hasCapitolBounty && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#EF4444]/20 border border-[#EF4444]/60 text-[9px] font-mono font-bold uppercase tracking-wider text-[#FCA5A5] shrink-0"
                                    title={`Capitol Bounty Active: ${r.capitolBountyReason ?? 'Priority Target'} (2x betrayal risk, +5 pop & sponsor funds to killer)`}
                                  >
                                    Bounty
                                  </span>
                                )}
                              </div>
                              <div className="text-[#94A3B8] mt-0.5 truncate">
                                {r.alive
                                  ? `${getThemeLocationLabel(page.arenaThemeId, r.location)} · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.teamLeaderName ? ` · Team ${r.teamLeaderName}` : ''}`
                                  : `Deceased · ${r.causeOfDeath ?? 'Killed'}`}
                              </div>
                              {r.alive && r.injuryCount > 0 && (
                                <div className="text-[#F59E0B] mt-0.5 leading-snug">
                                  {r.injuryCount} critical {r.injuryCount === 1 ? 'injury' : 'injuries'} ({r.injuryLabels.join(', ')})
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-mono tabular-nums text-right">
                              {r.kills} K
                            </span>
                            <button
                              type="button"
                              onClick={() => setInspectedTributeId(r.id)}
                              title={`Inspect ${r.name}'s full dossier`}
                              aria-label={`Inspect ${r.name}`}
                              className="p-1 rounded border border-[#2A3441] bg-[#0F1419] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 cursor-pointer"
                            >
                              <Info className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Current Teams in Play */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Teams
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {(page.teamsSnapshot ?? []).length} Active
                    </span>
                  </div>

                  {(page.teamsSnapshot ?? []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active teams in play.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#2A3441]">
                      {(page.teamsSnapshot ?? []).map((team) => {
                        const formattedMembers = team.memberNames.map((name, i) =>
                          i === 0 ? `${name} (Leader)` : name
                        );
                        return (
                          <div
                            key={team.id}
                            className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#E6ECF2] truncate">
                                Team {team.leaderName}
                              </span>
                              <span className="font-mono tabular-nums text-[#D4AF37] shrink-0">
                                {team.memberNames.length} Members
                              </span>
                            </div>
                            <div className="text-[#94A3B8] leading-snug">
                              {getThemeLocationLabel(page.arenaThemeId, team.location)} ·{' '}
                              {formatNameList(formattedMembers)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Current Romances in Play */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Romances
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {(page.romancesSnapshot ?? []).length} Active
                    </span>
                  </div>

                  {(page.romancesSnapshot ?? []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active romances in play.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#2A3441]">
                      {(page.romancesSnapshot ?? []).map((rom) => {
                        const names =
                          rom.allMemberNames && rom.allMemberNames.length >= 2
                            ? rom.allMemberNames
                            : [rom.tributeAName, rom.tributeBName];
                        const districts =
                          rom.allMemberDistricts && rom.allMemberDistricts.length >= 2
                            ? rom.allMemberDistricts
                            : [rom.districtA, rom.districtB];
                        const displayNames =
                          names.length <= 2
                            ? `${names[0]} & ${names[1]}`
                            : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
                        const displayDistricts =
                          districts.length <= 2
                            ? `District ${districts[0]} & District ${districts[1]}`
                            : `Districts ${districts.join(', ')}`;
                        return (
                          <div
                            key={rom.id}
                            className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-semibold truncate ${
                                  rom.isSecretAffair ? 'text-[#F59E0B]' : 'text-[#F472B6]'
                                }`}
                              >
                                {displayNames}
                              </span>
                              {rom.isSecretAffair && (
                                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-[#F59E0B]">
                                  Secret Affair
                                </span>
                              )}
                            </div>
                            <div className="text-[#94A3B8]">{displayDistricts}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tribute Locations at End of Phase */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Locations
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {aliveCount} Placed
                    </span>
                  </div>

                  <div className="divide-y divide-[#2A3441]">
                    {LOCATION_ORDER.map((loc) => {
                      const here = page.rosterSnapshot.filter(
                        (r) => r.alive && r.location === loc
                      );
                      return (
                        <div
                          key={loc}
                          className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#E6ECF2]">
                              {getThemeLocationLabel(page.arenaThemeId, loc)}
                            </span>
                            <span className="font-mono tabular-nums text-[#D4AF37] shrink-0">
                              {here.length}{' '}
                              {here.length === 1 ? 'Tribute' : 'Tributes'}
                            </span>
                          </div>
                          {here.length === 0 ? (
                            <div className="text-[#64748B]">None</div>
                          ) : (
                            <div className="text-[#94A3B8] leading-snug">
                              {here.map((r) => r.name).join(', ')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrevPage}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Page
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap cursor-pointer"
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Live Tribute Inspector Modal */}
      <TributeInspectorModal
        tribute={inspectedTribute}
        onClose={() => setInspectedTributeId(null)}
        onSpotlight={(tid) => {
          setSpotlightTributeId(tid);
          setSpotlightMode('filter');
        }}
      />

      {/* Head Gamemaker Console */}
      {gamemakerModeEnabled && onGamemakerAction && (
        <GamemakerPanel
          open={gamemakerPanelOpen}
          onClose={() => setGamemakerPanelOpen(false)}
          roster={page.rosterSnapshot}
          overrides={gamemakerOverrides ?? {}}
          finalEventOccurred={finalEventOccurred}
          arenaThemeId={page.arenaThemeId}
          twoVictorRuleActive={twoVictorRuleActive}
          gamemakerTwoVictorOutcome={gamemakerTwoVictorOutcome}
          isTrainingPhase={page.kind === 'training'}
          onOverrideTrainingScore={onOverrideTrainingScore}
          onAction={onGamemakerAction}
        />
      )}
    </div>
  );
};
