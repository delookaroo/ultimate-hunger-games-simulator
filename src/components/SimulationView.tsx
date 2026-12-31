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
  HeartCrack,
  Info,
  MapPin,
  Maximize2,
  Minimize2,
  Package,
  Pause,
  PawPrint,
  Play,
  Radio,
  Search,
  Shield,
  SkipForward,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Star,
  Swords,
  UserX,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  BossEntitySnapshot,
  CompanionSnapshot,
  GamemakerOverrides,
  LocationId,
  LogEntry,
  NpcAllySnapshot,
  SimulationPage,
  StorylineArc,
  TributeSnapshot,
} from '../engine/types';
import { GamemakerAction } from '../engine/simulator';
import { getThemeLocationLabel } from '../engine/arenaThemes';
import { getLabyrinthRingLabel } from '../engine/labyrinthSystem';
import { useBannerExpanded } from '../engine/bannerStyle';
import { soundEngine } from '../engine/soundEffects';
import { getTributeInkStyle, hexToRgba } from '../engine/tributeColors';
import { GamemakerPanel } from './GamemakerPanel';
import { KaijuLedgerPanel } from './KaijuLedgerPanel';
import { LiveArenaMap } from './LiveArenaMap';
import { StorylinesPanel } from './StorylinesPanel';
import { BannerPreviewByKey, PhaseBannerVisual } from './PhaseBannerVisual';
import { ThemeCategoryIcon } from './ThemeSymbols';
import { MonsterElementIcon, getElementVisual } from './MonsterAndKaijuIcons';
import { getMonsterStageDescription } from '../engine/monsterTamerCatalog';
import { TributeAvatar } from './TributeAvatar';
import { TributeInspectorModal } from './TributeInspectorModal';
import { CompanionInspectorModal } from './CompanionInspectorModal';
import { EntityInspectorModal, renderBossGlyph } from './EntityInspectorModal';
import {
  GLOW_PALETTE,
  PageDeathRevealMap,
  TributeGlowColor,
  buildPageDeathRevealMap,
  buildPageTributeGlowMap,
  buildStartOfPhaseGlowMap,
  formatGlowTooltip,
  getAvatarGlowPresentation,
  getCardGlowPresentation,
  getEntryGlowsForTribute,
  isBreakupExitForTribute,
  isTributePreviouslyDeadAtEntry,
  isTributeRevealedDeadAtEntry,
  resolveInvolvedTributesForEntry,
} from './tributeGlows';

function getTributeDisplayLocation(
  arenaThemeId: SimulationPage['arenaThemeId'],
  t: { location: LocationId; labyrinthRing?: number; labyrinthEscaped?: boolean }
): string {
  if (arenaThemeId === 'labyrinth_maze') {
    if (t.labyrinthEscaped) return getLabyrinthRingLabel(5);
    return getLabyrinthRingLabel(t.labyrinthRing ?? 0);
  }
  return getThemeLocationLabel(arenaThemeId, t.location);
}

function TombstoneIcon({ className = 'w-3 h-3 shrink-0 text-[#94A3B8]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Previously Deceased"
    >
      <path
        d="M4 13V7a4 4 0 0 1 8 0v6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M2.5 13.5h11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M8 5.4v3.4M6.5 6.8h3"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GlowColorIcon({
  color,
  className = 'w-3 h-3',
  useBrokenHeart = false,
}: {
  color: TributeGlowColor;
  className?: string;
  useBrokenHeart?: boolean;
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
      return useBrokenHeart ? (
        <HeartCrack className={cls} aria-label="Breakup" />
      ) : (
        <Heart className={cls} aria-label="Romance" />
      );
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

function escapeNameRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface NarrativeJumpRequest {
  targetEntryId?: string;
  targetLoc?: LocationId;
  direction: 'next' | 'prev';
  rawText: string;
  sourceEntry: LogEntry;
}

const CROSS_LOC_NOTE_RE = /(\[(?:Continue |Arrived from )[^\]]+\])/g;

function FormattedChronicleText({
  entry,
  involvedTributes,
  involvedCompanions,
  deathMap,
  onInspectTribute,
  onInspectCompanion,
  onJumpToNarrativeLink,
}: {
  entry: LogEntry;
  involvedTributes: TributeSnapshot[];
  involvedCompanions?: CompanionSnapshot[];
  deathMap: PageDeathRevealMap;
  onInspectTribute?: (tributeId: string, snapshot?: TributeSnapshot) => void;
  onInspectCompanion?: (companion: CompanionSnapshot) => void;
  onJumpToNarrativeLink?: (req: NarrativeJumpRequest) => void;
}) {
  const comps = involvedCompanions ?? [];
  const hasCrossLocNotes =
    Boolean(entry.text) &&
    (entry.text.includes('[Continue ') || entry.text.includes('[Arrived from '));
  if (!entry.text || (involvedTributes.length === 0 && comps.length === 0 && !hasCrossLocNotes)) {
    return <>{entry.text}</>;
  }

  type MatchCandidate =
    | { kind: 'tribute'; name: string; tribute: TributeSnapshot }
    | { kind: 'companion'; name: string; companion: CompanionSnapshot };

  const candidateMap = new Map<string, MatchCandidate>();
  for (const t of involvedTributes) {
    if (t.name && t.name.length >= 2 && !candidateMap.has(t.name)) {
      candidateMap.set(t.name, { kind: 'tribute', name: t.name, tribute: t });
    }
  }
  for (const c of comps) {
    if (c.name && c.name.length >= 2 && !candidateMap.has(c.name)) {
      candidateMap.set(c.name, { kind: 'companion', name: c.name, companion: c });
    }
  }

  const candidates = Array.from(candidateMap.values()).sort(
    (a, b) => b.name.length - a.name.length
  );

  const renderTributeSegment = (segmentText: string, segPrefix: string): React.ReactNode => {
    if (candidates.length === 0) return segmentText;
    const pattern = candidates.map((c) => escapeNameRegex(c.name)).join('|');
    const re = new RegExp(`(?<![A-Za-z0-9_])(${pattern})(?![A-Za-z0-9_])`, 'g');

    const segNodes: React.ReactNode[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;

    while ((match = re.exec(segmentText)) !== null) {
      const start = match.index;
      const matchedName = match[1];
      const end = start + matchedName.length;
      const candidate = candidateMap.get(matchedName);

      // Guard "Victor" in normal English title/status phrases ("the Victor of the Hunger Games", "secured Victor status", "Victor Quell")
      if (matchedName.toLowerCase() === 'victor') {
        const before = segmentText.slice(Math.max(0, start - 32), start);
        const after = segmentText.slice(end, Math.min(segmentText.length, end + 32));
        if (
          /(?:the|sole|joint|co-?|returning|fellow|former|past|crowned|a|new|secured|claim(?:s|ed|ing)?|earn(?:s|ed|ing)?|win(?:s|ning)?|won|achieve(?:s|d)?|granted|true|official|final|reigning|last)\s+$/i.test(before) ||
          /^\s+(?:of|quell|from|crowned|status|title|honors?|crown|circle|victory|rank|badge|privileges?)\b/i.test(after)
        ) {
          continue;
        }
      }

      if (start > lastIdx) {
        segNodes.push(segmentText.slice(lastIdx, start));
      }

      if (candidate?.kind === 'tribute') {
        const tribute = candidate.tribute;
        const previouslyDead = isTributePreviouslyDeadAtEntry(tribute, entry, deathMap);
        const revealedDead = isTributeRevealedDeadAtEntry(tribute, entry, deathMap);
        const liveColor =
          entry.tributeColorAtMessage?.[tribute.id] ??
          tribute.teamColor ??
          tribute.nameColor;
        const snap = entry.pointInTimeSnapshots?.[tribute.id] ?? tribute;

        segNodes.push(
          <button
            key={`${segPrefix}-tn-${keyIdx++}-${tribute.id}`}
            type="button"
            onClick={() => onInspectTribute?.(tribute.id, snap)}
            title={`Inspect ${tribute.name} at this moment`}
            style={{ color: previouslyDead ? '#94A3B8' : liveColor }}
            className={`inline font-bold hover:underline cursor-pointer align-baseline ${
              previouslyDead ? 'opacity-85' : revealedDead ? 'opacity-90' : ''
            }`}
          >
            {matchedName}
          </button>
        );
      } else if (candidate?.kind === 'companion') {
        const comp = candidate.companion;
        const compColor =
          entry.tributeColorAtMessage?.[comp.ownerId] ??
          comp.ownerColor ??
          '#34D399';
        segNodes.push(
          <button
            key={`${segPrefix}-cn-${keyIdx++}-${comp.id}`}
            type="button"
            onClick={() => onInspectCompanion?.(comp)}
            title={`Inspect companion ${comp.name} (${comp.species})`}
            style={{ color: comp.status === 'dead' ? '#94A3B8' : compColor }}
            className="inline font-bold hover:underline cursor-pointer align-baseline"
          >
            {matchedName}
          </button>
        );
      } else {
        segNodes.push(matchedName);
      }

      lastIdx = end;
    }

    if (lastIdx < segmentText.length) {
      segNodes.push(segmentText.slice(lastIdx));
    }

    return <React.Fragment key={segPrefix}>{segNodes}</React.Fragment>;
  };

  if (!hasCrossLocNotes) {
    return <>{renderTributeSegment(entry.text, 'body')}</>;
  }

  const segments = entry.text.split(CROSS_LOC_NOTE_RE);
  return (
    <>
      {segments.map((seg, idx) => {
        if (!seg) return null;
        if (
          (seg.startsWith('[Continue ') || seg.startsWith('[Arrived from ')) &&
          seg.endsWith(']')
        ) {
          const matchedLink = entry.narrativeLinks?.find((l) => l.text === seg);
          const direction: 'next' | 'prev' =
            matchedLink?.direction ??
            (seg.startsWith('[Arrived from ') ? 'prev' : 'next');
          return (
            <button
              key={`nl-${idx}`}
              type="button"
              onClick={() =>
                onJumpToNarrativeLink?.({
                  targetEntryId: matchedLink?.targetEntryId,
                  targetLoc: matchedLink?.targetLoc,
                  direction,
                  rawText: seg,
                  sourceEntry: entry,
                })
              }
              title={
                direction === 'next'
                  ? 'Jump to later events in that location'
                  : 'Jump to earlier events in that location'
              }
              className="inline text-left text-[#F5D76E] hover:text-[#FEF08A] underline decoration-[#F5D76E]/55 underline-offset-2 hover:decoration-[#FEF08A] cursor-pointer font-medium transition-colors align-baseline"
            >
              {seg}
            </button>
          );
        }
        return renderTributeSegment(seg, `seg-${idx}`);
      })}
    </>
  );
}

function StandingsTributeChip({
  tribute,
  glowColors,
  isLeader = false,
  onInspectTribute,
}: {
  tribute: TributeSnapshot;
  glowColors: TributeGlowColor[];
  isLeader?: boolean;
  onInspectTribute?: (tributeId: string, snapshot?: TributeSnapshot) => void;
}) {
  const activeColor = tribute.alive
    ? tribute.teamColor ?? tribute.nameColor
    : undefined;
  const cardGlow = getCardGlowPresentation(glowColors, {
    neutralClass: 'border-[#2A3441]/80 bg-[#0F1419]/85',
    tributeColor: activeColor,
    isPreviouslyDead: !tribute.alive,
  });
  const avatarGlow = getAvatarGlowPresentation(glowColors, {
    tributeColor: activeColor,
    isPreviouslyDead: !tribute.alive,
  });
  const tooltip = formatGlowTooltip(
    tribute.name,
    tribute.district,
    glowColors,
    !tribute.alive
  );

  return (
    <button
      type="button"
      onClick={() => onInspectTribute?.(tribute.id, tribute)}
      title={tooltip}
      style={cardGlow.style}
      className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors hover:brightness-110 cursor-pointer max-w-full ${
        !tribute.alive ? 'text-[#94A3B8]' : 'text-[#E6ECF2]'
      } ${cardGlow.className}`}
    >
      <TributeAvatar
        src={tribute.avatarUrl}
        name={tribute.name}
        nameColor={activeColor}
        size="xs"
        grayscale={!tribute.alive}
        showFallback
        style={avatarGlow.style}
        className={`!w-4 !h-4 !text-[8px] ${avatarGlow.className}`}
      />
      {isLeader && (
        <span
          className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F5D76E] shrink-0"
          title="Team Leader"
        >
          <Crown className="w-2.5 h-2.5 text-[#D4AF37]" />
          Leader
        </span>
      )}
      <span
        className={`truncate max-w-[116px] font-semibold ${
          activeColor ? 'tribute-ink' : ''
        } ${!tribute.alive ? 'line-through opacity-80' : ''}`}
        style={activeColor ? (getTributeInkStyle(activeColor) as React.CSSProperties) : undefined}
      >
        {tribute.name}
      </span>
      <span className="text-[9px] font-mono text-[#94A3B8] shrink-0">
        D{tribute.district}
      </span>
      {glowColors.map((c) => (
        <GlowColorIcon key={c} color={c} className="w-2.5 h-2.5" />
      ))}
    </button>
  );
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
  { id: 'revival', label: 'Revival' },
  { id: 'hazard', label: 'Hazard' },
  { id: 'supply', label: 'Supplies' },
  { id: 'sponsor', label: 'Sponsor' },
  { id: 'character', label: 'Character Development' },
  { id: 'movement', label: 'Movement' },
];

const KEY_MOMENT_KEYWORDS =
  /\b(kill|killed|kills|slain|slays|dead|died|dies|death|perish|perished|fatally|bleed|bled|maul|mauled|torn|gored|detonat|landmine|poison|poisoned|betray|betrayed|betrayal|defect|defected|mutiny|ambush|ambushed|romance|romantic|kiss|kissed|seduc|affair|cheat|cheated|broke up|breakup|orgy|critical injur|severe wound|insanity|snapped|spotlight|parachute|blood moon|dire wolf|gamemaker|rule change|two-victor|feast|final event|countdown|gong|training score|interview|formed a team|alliance|joined team|merged|abandoned|spared|revenge|vengeance|fire storm|monkey mutt|acidic fog|tidal wave|dust storm|tornado|blizzard|wolf mutt|lizard mutt|barrier dome|flood|carnivorous bird|suicide|herpes|victor|solar flare|sinkhole|crevasse|strangler|arc storm|demolition|avalanche|monsoon|sandstorm|geyser|scorpion|chlorine|cryo|lightning|hypothermia|reviv|resurrect)\b/i;

function isKeyMomentEntry(entry: LogEntry): boolean {
  if (entry.isRoutineSustenance) return false;
  if (
    entry.category === 'combat' ||
    entry.category === 'sponsor' ||
    entry.category === 'arena' ||
    entry.category === 'betrayal' ||
    entry.category === 'gamemaker' ||
    entry.category === 'revival'
  ) {
    return true;
  }
  if (entry.category === 'wildlife') {
    // Routine hunting has isRoutineSustenance=true (filtered above); dangerous predators & dire wolves stay visible
    return true;
  }
  if (entry.category === 'romance' || entry.category === 'character') {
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
  activeSiteThemeId?: string;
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
    case 'revival':
      return 'Revival';
    case 'sponsor':
      return 'Sponsor';
    case 'character':
      return 'Character Development';
    default:
      return 'System';
  }
}

function CategoryIcon({
  cat,
  themeId,
  isNegativeSpotlight = false,
  isVictorAnnouncement = false,
}: {
  cat: LogEntry['category'];
  themeId?: string;
  isNegativeSpotlight?: boolean;
  isVictorAnnouncement?: boolean;
}) {
  return (
    <ThemeCategoryIcon
      cat={cat}
      themeId={themeId}
      isNegativeSpotlight={isNegativeSpotlight}
      isVictorAnnouncement={isVictorAnnouncement}
      className="w-4 h-4 shrink-0"
    />
  );
}

function LogEntryRow({
  entry,
  page,
  themeId,
  roster,
  rosterById,
  sortedRosterByLongestName,
  deathMap,
  highlighted = false,
  flashHighlight = false,
  onInspectTribute,
  onInspectCompanion,
  onInspectNpcAlly,
  onInspectBoss,
  onJumpToNarrativeLink,
}: {
  entry: LogEntry;
  page: SimulationPage;
  themeId?: string;
  roster: TributeSnapshot[];
  rosterById: Map<string, TributeSnapshot>;
  sortedRosterByLongestName: TributeSnapshot[];
  deathMap: PageDeathRevealMap;
  highlighted?: boolean;
  flashHighlight?: boolean;
  onInspectTribute?: (
    tributeId: string,
    snapshot?: TributeSnapshot,
    entryId?: string
  ) => void;
  onInspectCompanion?: (companion: CompanionSnapshot) => void;
  onInspectNpcAlly?: (ally: NpcAllySnapshot) => void;
  onInspectBoss?: (boss: BossEntitySnapshot) => void;
  onJumpToNarrativeLink?: (req: NarrativeJumpRequest) => void;
}) {
  const involvedTributes = resolveInvolvedTributesForEntry(
    entry,
    roster,
    rosterById,
    sortedRosterByLongestName
  );
  const involvedCompanions = entry.involvedCompanions ?? [];
  const involvedNpcAllies = entry.involvedNpcAllies ?? [];
  const involvedBosses = entry.involvedBosses ?? [];
  const isVictorAnnouncement = Boolean(
    entry.victorIds && entry.victorIds.length > 0
  );

  const renderTributeCard = (t: TributeSnapshot) => {
    const previouslyDead = isTributePreviouslyDeadAtEntry(t, entry, deathMap);
    const revealedDead = isTributeRevealedDeadAtEntry(t, entry, deathMap);
    const glowColors = getEntryGlowsForTribute(
      entry,
      t.id,
      page,
      deathMap,
      t
    );
    const liveColor =
      entry.tributeColorAtMessage?.[t.id] ?? t.teamColor ?? t.nameColor;
    const cardColor = previouslyDead ? undefined : liveColor;
    const cardGlow = getCardGlowPresentation(glowColors, {
      neutralClass: revealedDead
        ? 'border-[#2A3441]/60 bg-[#0F1419]/65 hover:border-[#475569]'
        : 'border-[#2A3441]/80 bg-[#131920]/80 hover:brightness-110',
      tributeColor: cardColor,
      isPreviouslyDead: previouslyDead,
    });
    const avatarGlow = getAvatarGlowPresentation(glowColors, {
      tributeColor: cardColor,
      isPreviouslyDead: previouslyDead,
    });
    const tooltip = formatGlowTooltip(
      t.name,
      t.district,
      glowColors,
      revealedDead
    );
    const useBrokenHeart = isBreakupExitForTribute(entry, t.id);
    const pointInTimeSnap = entry.pointInTimeSnapshots?.[t.id] ?? t;

    return (
      <button
        key={t.id}
        type="button"
        onClick={() => onInspectTribute?.(t.id, pointInTimeSnap, entry.id)}
        title={tooltip}
        style={cardGlow.style}
        className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
          previouslyDead || revealedDead ? 'text-[#94A3B8]' : 'text-[#E6ECF2]'
        } ${cardGlow.className}`}
      >
        <TributeAvatar
          src={t.avatarUrl}
          name={t.name}
          nameColor={cardColor}
          size="xs"
          grayscale={previouslyDead || revealedDead}
          showFallback
          style={avatarGlow.style}
          className={`!w-5 !h-5 !text-[8px] ${avatarGlow.className}`}
        />
        <span
          className={`truncate max-w-[116px] font-semibold ${
            !previouslyDead && cardColor ? 'tribute-ink' : ''
          } ${previouslyDead || revealedDead ? 'line-through opacity-80' : ''}`}
          style={
            !previouslyDead && cardColor
              ? (getTributeInkStyle(cardColor) as React.CSSProperties)
              : undefined
          }
        >
          {t.name}
        </span>
        <span className="text-[10px] font-mono text-[#94A3B8]">
          D{t.district}
        </span>
        {previouslyDead && <TombstoneIcon className="w-3 h-3 shrink-0 text-[#94A3B8]" />}
        {!previouslyDead && revealedDead && !glowColors.includes('death') && (
          <Skull
            className="w-2.5 h-2.5 text-[#64748B] shrink-0"
            aria-label="Deceased"
          />
        )}
        {glowColors.map((c) => (
          <GlowColorIcon
            key={c}
            color={c}
            useBrokenHeart={useBrokenHeart}
            className="w-2.5 h-2.5"
          />
        ))}
      </button>
    );
  };

  const renderCompanionCard = (comp: CompanionSnapshot) => {
    const ownerSnap = rosterById.get(comp.ownerId);
    const liveOwnerColor =
      entry.tributeColorAtMessage?.[comp.ownerId] ??
      comp.ownerColor ??
      ownerSnap?.teamColor ??
      ownerSnap?.nameColor ??
      '#34D399';
    const isDead = comp.status === 'dead';
    const isDeparted = comp.status === 'departed';
    const tooltip = `${comp.name} (${comp.species}) — Companion of ${comp.ownerName}${
      comp.injuries.length > 0 ? ` · Injured: ${comp.injuries.join(', ')}` : ''
    }${comp.needsFood && comp.nightsUnfed > 0 ? ` · Unfed ${comp.nightsUnfed}n` : ''}`;

    return (
      <button
        key={`comp-${comp.id}`}
        type="button"
        onClick={() =>
          onInspectCompanion?.({
            ...comp,
            ownerColor: liveOwnerColor,
          })
        }
        title={tooltip}
        style={{
          borderColor: isDead
            ? 'rgba(100, 116, 139, 0.5)'
            : hexToRgba(liveOwnerColor, 0.58),
          backgroundColor: isDead
            ? 'rgba(15, 20, 25, 0.7)'
            : 'rgba(14, 24, 22, 0.88)',
        }}
        className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border border-dashed text-[11px] font-medium transition-colors hover:brightness-115 cursor-pointer ${
          isDead || isDeparted ? 'text-[#94A3B8]' : 'text-[#D1FAE5]'
        }`}
      >
        <span
          className="w-5 h-5 rounded flex items-center justify-center shrink-0"
          style={{
            backgroundColor: isDead
              ? 'rgba(51, 65, 85, 0.5)'
              : hexToRgba(liveOwnerColor, 0.18),
          }}
          aria-hidden="true"
        >
          <PawPrint
            className="w-3 h-3"
            style={{ color: isDead ? '#94A3B8' : liveOwnerColor }}
          />
        </span>
        <span
          className={`truncate max-w-[112px] font-semibold tribute-ink ${
            isDead ? 'line-through opacity-75' : ''
          }`}
          style={
            !isDead
              ? (getTributeInkStyle(liveOwnerColor) as React.CSSProperties)
              : undefined
          }
        >
          {comp.name}
        </span>
        {isDead && (
          <Skull className="w-2.5 h-2.5 text-[#F87171] shrink-0" aria-label="Companion Fallen" />
        )}
        {!isDead && comp.injuries.length > 0 && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#F87171] shrink-0"
            title={`Injured: ${comp.injuries.join(', ')}`}
          />
        )}
      </button>
    );
  };

  const renderNpcAllyCard = (ally: NpcAllySnapshot) => {
    const ownerSnap = rosterById.get(ally.ownerId);
    const liveOwnerColor =
      entry.tributeColorAtMessage?.[ally.ownerId] ??
      ally.ownerColor ??
      ownerSnap?.teamColor ??
      ownerSnap?.nameColor ??
      '#D4AF37';
    const isDeparted = ally.status === 'departed';
    const tooltip = `${ally.name} (${ally.role}) — Allied with ${ally.ownerName} · +${ally.combatBonus} Combat · ${ally.assists} assists${
      ally.kills > 0 ? ` · ${ally.kills} kill assists` : ''
    }`;

    return (
      <button
        key={`npc-${ally.id}`}
        type="button"
        onClick={() =>
          onInspectNpcAlly?.({
            ...ally,
            ownerColor: liveOwnerColor,
          })
        }
        title={tooltip}
        style={{
          borderColor: isDeparted
            ? 'rgba(100, 116, 139, 0.5)'
            : hexToRgba(liveOwnerColor, 0.72),
          backgroundColor: isDeparted
            ? 'rgba(15, 20, 25, 0.7)'
            : hexToRgba(liveOwnerColor, 0.11),
        }}
        className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border border-dashed text-[11px] font-medium transition-colors hover:brightness-115 cursor-pointer ${
          isDeparted ? 'text-[#94A3B8]' : 'text-[#F8FAFC]'
        }`}
      >
        <span
          className="w-5 h-5 rounded flex items-center justify-center shrink-0 border border-dashed"
          style={{
            borderColor: isDeparted
              ? 'rgba(100, 116, 139, 0.45)'
              : hexToRgba(liveOwnerColor, 0.55),
            backgroundColor: isDeparted
              ? 'rgba(51, 65, 85, 0.5)'
              : hexToRgba(liveOwnerColor, 0.2),
          }}
          aria-hidden="true"
        >
          <Star
            className="w-3 h-3"
            style={{ color: isDeparted ? '#94A3B8' : liveOwnerColor }}
          />
        </span>
        <span
          className={`truncate max-w-[118px] font-semibold tribute-ink ${
            isDeparted ? 'opacity-75' : ''
          }`}
          style={
            !isDeparted
              ? (getTributeInkStyle(liveOwnerColor) as React.CSSProperties)
              : undefined
          }
        >
          {ally.name}
        </span>
        <span
          className="text-[9px] font-mono uppercase tracking-wider px-1 rounded"
          style={{
            color: isDeparted ? '#94A3B8' : liveOwnerColor,
            backgroundColor: isDeparted
              ? 'rgba(51, 65, 85, 0.35)'
              : hexToRgba(liveOwnerColor, 0.15),
          }}
        >
          ALLY
        </span>
      </button>
    );
  };

  const renderBossCard = (boss: BossEntitySnapshot) => {
    const accent = boss.accentHex || '#EF4444';
    const isDefeated = boss.status === 'defeated';
    const hpPct =
      typeof boss.hp === 'number' && typeof boss.maxHp === 'number' && boss.maxHp > 0
        ? Math.max(0, Math.min(100, Math.round((boss.hp / boss.maxHp) * 100)))
        : null;
    const tooltip = `${boss.name} — ${boss.title} (${boss.threatLevel})${
      hpPct !== null ? ` · HP ${hpPct}%` : ''
    }${boss.kills > 0 ? ` · ${boss.kills} kills` : ''}`;

    return (
      <button
        key={`boss-${boss.id}`}
        type="button"
        onClick={() => onInspectBoss?.(boss)}
        title={tooltip}
        style={{
          borderColor: isDefeated ? 'rgba(100, 116, 139, 0.6)' : hexToRgba(accent, 0.85),
          background: isDefeated
            ? 'rgba(15, 20, 26, 0.85)'
            : `linear-gradient(135deg, ${hexToRgba(accent, 0.2)}, rgba(10, 13, 18, 0.94))`,
          boxShadow: isDefeated ? undefined : `0 0 10px ${hexToRgba(accent, 0.24)}`,
        }}
        className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border-[1.5px] text-[11px] font-semibold transition-all hover:brightness-115 cursor-pointer ${
          isDefeated ? 'text-[#94A3B8]' : 'text-[#F8FAFC]'
        }`}
      >
        <span
          className="w-5 h-5 rounded flex items-center justify-center shrink-0 border"
          style={{
            borderColor: isDefeated ? 'rgba(100, 116, 139, 0.5)' : hexToRgba(accent, 0.7),
            backgroundColor: isDefeated
              ? 'rgba(30, 41, 59, 0.7)'
              : hexToRgba(accent, 0.22),
          }}
          aria-hidden="true"
        >
          {renderBossGlyph(boss.iconKind, 'w-3 h-3', {
            color: isDefeated ? '#94A3B8' : accent,
          })}
        </span>
        <span
          className={`truncate max-w-[132px] font-bold ${
            isDefeated ? 'line-through opacity-80' : ''
          }`}
          style={{ color: isDefeated ? '#94A3B8' : '#F8FAFC' }}
        >
          {boss.name}
        </span>
        <span
          className="text-[9px] font-mono font-bold uppercase tracking-wider px-1 rounded"
          style={{
            color: isDefeated ? '#94A3B8' : accent,
            backgroundColor: isDefeated
              ? 'rgba(30, 41, 59, 0.6)'
              : hexToRgba(accent, 0.16),
          }}
        >
          {isDefeated ? 'SLAIN' : 'BOSS'}
        </span>
        {!isDefeated && hpPct !== null && (
          <span className="text-[10px] font-mono tabular-nums text-[#E2E8F0]">
            {hpPct}%
          </span>
        )}
        {boss.kills > 0 && (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-mono tabular-nums text-[#FCA5A5]">
            <Skull className="w-2.5 h-2.5" />
            {boss.kills}
          </span>
        )}
      </button>
    );
  };

  // Determine whether to render multi-party team grouping boxes
  const partyGroups = entry.partyGroups ?? [];
  const hasMultiPartyTeams =
    partyGroups.length >= 2 &&
    partyGroups.some((g) => Boolean(g.teamId) && g.memberIds.length >= 2);
  const groupedIdSet = new Set<string>();
  if (hasMultiPartyTeams) {
    for (const g of partyGroups) {
      for (const id of g.memberIds) groupedIdSet.add(id);
    }
  }
  const extraTributes = hasMultiPartyTeams
    ? involvedTributes.filter((t) => !groupedIdSet.has(t.id))
    : [];
  const placedCompanionIds = new Set<string>();
  const placedNpcAllyIds = new Set<string>();

  return (
    <div
      id={`log-entry-${entry.id}`}
      className={`py-3.5 first:pt-1 last:pb-1 flex gap-3.5 transition-all duration-300 scroll-mt-24 ${
        flashHighlight
          ? 'bg-[#D4AF37]/20 ring-1 ring-[#F5D76E]/80 -mx-3 px-3 rounded-lg'
          : isVictorAnnouncement
          ? 'bg-[#FACC15]/[0.08] border-l-2 border-[#FACC15] -mx-3 px-3 rounded-r-lg'
          : entry.category === 'revival'
          ? 'bg-white/[0.06] border-l-2 border-white -mx-3 px-3 rounded-r-lg'
          : highlighted
          ? 'bg-[#D4AF37]/10 -mx-3 px-3 rounded-lg'
          : ''
      }`}
    >
      <div className="mt-0.5">
        <CategoryIcon
          cat={entry.category}
          themeId={themeId}
          isNegativeSpotlight={Boolean(entry.isNegativeSpotlight)}
          isVictorAnnouncement={isVictorAnnouncement}
        />
      </div>
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="text-xs text-[#94A3B8] flex items-center gap-2">
          <span className={entry.category === 'revival' ? 'text-white font-semibold' : ''}>
            {isVictorAnnouncement
              ? 'Victor Crowning'
              : getCategoryLabel(entry.category)}
          </span>
          {isVictorAnnouncement && (
            <span className="text-[#FDE047] font-semibold">· Official Broadcast</span>
          )}
          {entry.category === 'revival' && !isVictorAnnouncement && (
            <span className="text-white/90 font-semibold">· Returned From Death</span>
          )}
          {highlighted && (
            <span className="text-[#D4AF37] font-semibold">· Spotlight</span>
          )}
        </div>
        <p
          className={`text-sm sm:text-[15px] leading-relaxed ${
            isVictorAnnouncement
              ? 'text-[#FEF9C3] font-semibold'
              : entry.category === 'revival'
              ? 'text-white font-medium'
              : 'text-[#E6ECF2]'
          }`}
        >
          <FormattedChronicleText
            entry={entry}
            involvedTributes={involvedTributes}
            involvedCompanions={involvedCompanions}
            deathMap={deathMap}
            onInspectTribute={(tid, snap) => onInspectTribute?.(tid, snap, entry.id)}
            onInspectCompanion={onInspectCompanion}
            onJumpToNarrativeLink={onJumpToNarrativeLink}
          />
        </p>
        {(involvedTributes.length > 0 ||
          involvedCompanions.length > 0 ||
          involvedNpcAllies.length > 0 ||
          involvedBosses.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {hasMultiPartyTeams ? (
              <>
                {partyGroups.map((group, gIdx) => {
                  const members = group.memberIds
                    .map((id) => rosterById.get(id))
                    .filter((s): s is TributeSnapshot => Boolean(s));
                  if (members.length === 0) return null;
                  const memberIdSet = new Set(members.map((m) => m.id));
                  const groupCompanions = involvedCompanions.filter(
                    (c) => memberIdSet.has(c.ownerId) && !placedCompanionIds.has(c.id)
                  );
                  for (const gc of groupCompanions) placedCompanionIds.add(gc.id);
                  const groupNpcAllies = involvedNpcAllies.filter(
                    (a) => memberIdSet.has(a.ownerId) && !placedNpcAllyIds.has(a.id)
                  );
                  for (const ga of groupNpcAllies) placedNpcAllyIds.add(ga.id);
                  const isTeamBox =
                    Boolean(group.teamId) &&
                    (members.length >= 2 ||
                      (members.length >= 1 &&
                        (groupCompanions.length >= 1 || groupNpcAllies.length >= 1)));
                  const boxColor =
                    group.color ??
                    entry.tributeColorAtMessage?.[members[0].id] ??
                    members[0].teamColor ??
                    members[0].nameColor ??
                    '#D4AF37';
                  if (isTeamBox) {
                    return (
                      <div
                        key={`pg-${gIdx}-${group.teamId ?? members[0].id}`}
                        style={{
                          borderColor: hexToRgba(boxColor, 0.72),
                          backgroundColor: hexToRgba(boxColor, 0.09),
                        }}
                        title={group.label ?? 'Allied Team'}
                        className="inline-flex flex-wrap items-center gap-1.5 px-2 py-1 rounded-lg border"
                      >
                        {members.map((m) => renderTributeCard(m))}
                        {groupCompanions.map((c) => renderCompanionCard(c))}
                        {groupNpcAllies.map((a) => renderNpcAllyCard(a))}
                      </div>
                    );
                  }
                  return (
                    <React.Fragment key={`pg-${gIdx}-${members[0].id}`}>
                      {members.map((m) => renderTributeCard(m))}
                      {groupCompanions.map((c) => renderCompanionCard(c))}
                      {groupNpcAllies.map((a) => renderNpcAllyCard(a))}
                    </React.Fragment>
                  );
                })}
                {extraTributes.map((t) => renderTributeCard(t))}
                {involvedCompanions
                  .filter((c) => !placedCompanionIds.has(c.id))
                  .map((c) => renderCompanionCard(c))}
                {involvedNpcAllies
                  .filter((a) => !placedNpcAllyIds.has(a.id))
                  .map((a) => renderNpcAllyCard(a))}
                {involvedBosses.map((b) => renderBossCard(b))}
              </>
            ) : (
              <>
                {involvedTributes.map((t) => renderTributeCard(t))}
                {involvedCompanions.map((c) => renderCompanionCard(c))}
                {involvedNpcAllies.map((a) => renderNpcAllyCard(a))}
                {involvedBosses.map((b) => renderBossCard(b))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  pages,
  currentIndex,
  activeSiteThemeId,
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
  const [bannerExpanded, setBannerExpanded] = useBannerExpanded();
  const [standingsOpen, setStandingsOpen] = useState(true);
  const [standingsViewMode, setStandingsViewMode] = useState<'start' | 'end'>('start');
  const [bannerCountMode, setBannerCountMode] = useState<'start' | 'end'>('start');
  const [hideDeadTributes, setHideDeadTributes] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightTributeId, setSpotlightTributeId] = useState<string>('');
  const [spotlightMode, setSpotlightMode] = useState<'filter' | 'highlight'>('filter');
  const [selectedRegion, setSelectedRegion] = useState<LocationId | 'all'>('all');
  const [inspectedTarget, setInspectedTarget] = useState<{
    id: string;
    snapshot?: TributeSnapshot;
    entryId?: string;
  } | null>(null);
  const [inspectedCompanion, setInspectedCompanion] =
    useState<CompanionSnapshot | null>(null);
  const [inspectedNpcAlly, setInspectedNpcAlly] =
    useState<NpcAllySnapshot | null>(null);
  const [inspectedBoss, setInspectedBoss] =
    useState<BossEntitySnapshot | null>(null);
  const [gamemakerPanelOpen, setGamemakerPanelOpen] = useState(false);
  const [chronicleTab, setChronicleTab] = useState<'chronicle' | 'storylines' | 'kaiju_ledger'>('chronicle');
  const [focusedStoryline, setFocusedStoryline] = useState<StorylineArc | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sideRailTab, setSideRailTab] = useState<'standings' | 'teams' | 'romances' | 'locations'>('standings');
  const [autoPlayActive, setAutoPlayActive] = useState(false);
  const [autoPlaySpeedMs, setAutoPlaySpeedMs] = useState<1800 | 3500 | 6000>(3500);
  const [autoPlayMenuOpen, setAutoPlayMenuOpen] = useState(false);
  const [pauseOnWatchedDeath, setPauseOnWatchedDeath] = useState(true);
  const [pauseOnMajorEvent, setPauseOnMajorEvent] = useState(true);
  const [autoPlayPauseNotice, setAutoPlayPauseNotice] = useState<string | null>(null);
  const [watchedTributeIds, setWatchedTributeIds] = useState<string[]>([]);
  const [watchlistFilterActive, setWatchlistFilterActive] = useState(false);
  const [watchlistPickerOpen, setWatchlistPickerOpen] = useState(false);
  const [flashEntryId, setFlashEntryId] = useState<string | null>(null);
  const [gimmickFilter, setGimmickFilter] = useState<string>('all');

  const lastPlayedPageIdRef = useRef<string | null>(null);
  const prevPageIdForAutoPauseRef = useRef<string | null>(null);
  const autoPlayMenuRef = useRef<HTMLDivElement | null>(null);
  const watchlistPickerRef = useRef<HTMLDivElement | null>(null);
  const firstPageIdRef = useRef<string | null>(pages[0]?.id ?? null);
  const flashTimeoutRef = useRef<number | null>(null);

  const handleInspectTribute = (
    tributeId: string,
    snapshot?: TributeSnapshot,
    entryId?: string
  ) => {
    setInspectedCompanion(null);
    setInspectedNpcAlly(null);
    setInspectedBoss(null);
    setInspectedTarget({ id: tributeId, snapshot, entryId });
  };

  const handleInspectCompanion = (companion: CompanionSnapshot) => {
    setInspectedTarget(null);
    setInspectedNpcAlly(null);
    setInspectedBoss(null);
    setInspectedCompanion(companion);
  };

  const handleInspectNpcAlly = (ally: NpcAllySnapshot) => {
    setInspectedTarget(null);
    setInspectedCompanion(null);
    setInspectedBoss(null);
    setInspectedNpcAlly(ally);
  };

  const handleInspectBoss = (boss: BossEntitySnapshot) => {
    setInspectedTarget(null);
    setInspectedCompanion(null);
    setInspectedNpcAlly(null);
    setInspectedBoss(boss);
  };

  const toggleWatchedTribute = (tributeId: string) => {
    setWatchedTributeIds((prev) => {
      if (prev.includes(tributeId)) {
        const next = prev.filter((id) => id !== tributeId);
        if (next.length === 0) setWatchlistFilterActive(false);
        return next;
      }
      if (prev.length >= 4) return prev;
      return [...prev, tributeId];
    });
  };

  // Reset watchlist & auto-play if a brand new game session starts
  useEffect(() => {
    const newFirstId = pages[0]?.id ?? null;
    if (newFirstId && firstPageIdRef.current && newFirstId !== firstPageIdRef.current) {
      setWatchedTributeIds([]);
      setWatchlistFilterActive(false);
      setAutoPlayActive(false);
      setAutoPlayPauseNotice(null);
    }
    firstPageIdRef.current = newFirstId;
  }, [pages]);

  // Close Auto-Play & Watchlist dropdowns on outside click
  useEffect(() => {
    if (!autoPlayMenuOpen && !watchlistPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (autoPlayMenuOpen && autoPlayMenuRef.current && !autoPlayMenuRef.current.contains(target)) {
        setAutoPlayMenuOpen(false);
      }
      if (watchlistPickerOpen && watchlistPickerRef.current && !watchlistPickerRef.current.contains(target)) {
        setWatchlistPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [autoPlayMenuOpen, watchlistPickerOpen]);

  const page = pages[currentIndex];
  const isGodzillaBiome = page.arenaThemeId === 'godzilla_tokyo';
  const kaijuLedger = page.kaijuLedgerSnapshot;

  // Smart Auto-Pause checks whenever a new phase loads while Auto-Play is active
  useEffect(() => {
    if (!page) return;
    const prevId = prevPageIdForAutoPauseRef.current;
    prevPageIdForAutoPauseRef.current = page.id;

    if (!autoPlayActive || !prevId || prevId === page.id) return;

    if (page.kind === 'results') {
      setAutoPlayActive(false);
      setAutoPlayPauseNotice(null);
      return;
    }

    if (pauseOnWatchedDeath && watchedTributeIds.length > 0) {
      const startMap = new Map((page.startRosterSnapshot ?? []).map((t) => [t.id, t]));
      const newlyFallenWatched = watchedTributeIds
        .map((id) => {
          const endSnap = page.rosterSnapshot.find((t) => t.id === id);
          const startSnap = startMap.get(id);
          const fellInCycle = (page.fallenThisCycle ?? []).some((f) => f.tributeId === id);
          if (endSnap && !endSnap.alive && ((startSnap && startSnap.alive) || fellInCycle)) {
            return endSnap.name;
          }
          return null;
        })
        .filter((name): name is string => Boolean(name));

      if (newlyFallenWatched.length > 0) {
        setAutoPlayActive(false);
        setAutoPlayPauseNotice(`Auto-Play paused: ${newlyFallenWatched.join(', ')} fell this phase`);
        return;
      }
    }

    if (pauseOnMajorEvent) {
      const isMajor =
        page.kind === 'bloodbath' ||
        page.kind === 'event' ||
        page.kind === 'final_event' ||
        Boolean(page.activeWeather?.isBloodMoon);
      if (isMajor) {
        setAutoPlayActive(false);
        setAutoPlayPauseNotice(`Auto-Play paused: ${page.title}`);
        return;
      }
    }
  }, [page, autoPlayActive, pauseOnWatchedDeath, pauseOnMajorEvent, watchedTributeIds]);

  // Auto-Play phase advance timer
  useEffect(() => {
    if (!autoPlayActive) return;
    if (inspectedTarget || gamemakerPanelOpen) return;
    if (page?.kind === 'results') {
      setAutoPlayActive(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onContinue();
    }, autoPlaySpeedMs);
    return () => window.clearTimeout(timer);
  }, [autoPlayActive, autoPlaySpeedMs, currentIndex, inspectedTarget, gamemakerPanelOpen, page?.kind, onContinue]);

  // Keyboard navigation: Left Arrow = Prev, Right Arrow = Continue, Space = Toggle Auto-Play
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (inspectedTarget || gamemakerPanelOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          e.preventDefault();
          setAutoPlayActive(false);
          setAutoPlayPauseNotice(null);
          onPrevPage();
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlayActive(false);
        setAutoPlayPauseNotice(null);
        onContinue();
      } else if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        setAutoPlayPauseNotice(null);
        setAutoPlayActive((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, inspectedTarget, gamemakerPanelOpen, onPrevPage, onContinue]);

  useEffect(() => {
    if (!isGodzillaBiome && chronicleTab === 'kaiju_ledger') {
      setChronicleTab('chronicle');
    }
  }, [isGodzillaBiome, chronicleTab]);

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

  const standingsRoster =
    standingsViewMode === 'start' && page.startRosterSnapshot
      ? page.startRosterSnapshot
      : page.rosterSnapshot;
  const standingsTeams =
    standingsViewMode === 'start' && page.startTeamsSnapshot
      ? page.startTeamsSnapshot
      : page.teamsSnapshot ?? [];
  const standingsRomances =
    standingsViewMode === 'start' && page.startRomancesSnapshot
      ? page.startRomancesSnapshot
      : page.romancesSnapshot ?? [];

  const prevPage = currentIndex > 0 ? pages[currentIndex - 1] : undefined;
  const hasStartCountRoster = Boolean(page.startRosterSnapshot || prevPage?.rosterSnapshot);
  const bannerCountRoster =
    bannerCountMode === 'start'
      ? page.startRosterSnapshot ?? prevPage?.rosterSnapshot ?? page.rosterSnapshot
      : page.rosterSnapshot;
  const aliveCount = bannerCountRoster.filter((r) => r.alive).length;
  const assimilatedAliveCount =
    page.arenaThemeId === 'arctic_station'
      ? bannerCountRoster.filter((r) => r.alive && r.isAssimilatedThing).length
      : 0;
  const activeBorgCount = bannerCountRoster.filter(
    (r) => r.isBorgAssimilated && r.stBorgDroneActive
  ).length;
  const activeBlackLanternCount = bannerCountRoster.filter(
    (r) => r.isBlackLanternActive
  ).length;
  const labyrinthEscapedCount =
    page.arenaThemeId === 'labyrinth_maze'
      ? bannerCountRoster.filter((r) => r.labyrinthEscaped).length
      : 0;
  const standingsAliveCount = standingsRoster.filter((r) => r.alive).length;
  const standingsDeadCount = standingsRoster.length - standingsAliveCount;
  const visibleStandings = hideDeadTributes
    ? standingsRoster.filter((r) => r.alive)
    : standingsRoster;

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


  const rosterById = useMemo(
    () => new Map(page.rosterSnapshot.map((r) => [r.id, r])),
    [page.rosterSnapshot]
  );

  const standingsRosterById = useMemo(
    () => new Map(standingsRoster.map((r) => [r.id, r])),
    [standingsRoster]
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

  const startOfPhaseGlowsById = useMemo(
    () => buildStartOfPhaseGlowMap(page),
    [page]
  );

  const standingsGlowsById =
    standingsViewMode === 'start' ? startOfPhaseGlowsById : pageTributeGlowsById;

  const spotlightTribute: TributeSnapshot | null = spotlightTributeId
    ? rosterById.get(spotlightTributeId) ?? null
    : null;
  const inspectedTribute: TributeSnapshot | null = inspectedTarget
    ? inspectedTarget.snapshot ?? rosterById.get(inspectedTarget.id) ?? null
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

  const watchedTributes = useMemo(
    () =>
      watchedTributeIds
        .map((id) => rosterById.get(id))
        .filter((t): t is TributeSnapshot => Boolean(t)),
    [watchedTributeIds, rosterById]
  );

  const matchesWatchlist = (entry: LogEntry): boolean => {
    if (watchedTributes.length === 0) return true;
    const idSet = new Set(watchedTributeIds);
    if (entry.involvedIds?.some((id) => idSet.has(id))) return true;
    const lowerText = entry.text.toLowerCase();
    return watchedTributes.some((t) => lowerText.includes(t.name.toLowerCase()));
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
    if (watchlistFilterActive && watchedTributes.length > 0 && !matchesWatchlist(entry)) {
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
    (watchlistFilterActive && watchedTributes.length > 0) ||
    Boolean(liveFocusedStoryline) ||
    selectedRegion !== 'all';

  const clearAllFilters = () => {
    setCategoryFilter('all');
    setSearchQuery('');
    setSpotlightTributeId('');
    setWatchlistFilterActive(false);
    setFocusedStoryline(null);
    setSelectedRegion('all');
  };

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }
    };
  }, []);

  const handleJumpToNarrativeLink = (req: NarrativeJumpRequest) => {
    const sections = page.locationSections ?? [];
    const entryById = new Map<string, { entry: LogEntry; loc?: LocationId }>();
    for (const e of page.introEntries ?? []) entryById.set(e.id, { entry: e });
    for (const sec of sections) {
      for (const e of sec.entries) entryById.set(e.id, { entry: e, loc: sec.location });
    }
    for (const e of page.outroEntries ?? []) entryById.set(e.id, { entry: e });
    for (const e of page.entries) {
      if (!entryById.has(e.id)) entryById.set(e.id, { entry: e, loc: e.locationId });
    }

    let resolved: { entry: LogEntry; loc?: LocationId } | undefined = req.targetEntryId
      ? entryById.get(req.targetEntryId)
      : undefined;

    if (!resolved && sections.length > 0) {
      let targetSec = req.targetLoc
        ? sections.find((s) => s.location === req.targetLoc)
        : undefined;
      if (!targetSec) {
        const lowerRaw = req.rawText.toLowerCase();
        targetSec = sections.find((s) => {
          const lbl = (
            s.customLabel ?? getThemeLocationLabel(page.arenaThemeId, s.location)
          ).toLowerCase();
          return lbl.length > 0 && lowerRaw.includes(lbl);
        });
      }
      if (targetSec && targetSec.entries.length > 0) {
        const sourceIds = new Set(req.sourceEntry.involvedIds ?? []);
        const candidates = targetSec.entries.filter(
          (e) =>
            e.id !== req.sourceEntry.id &&
            (sourceIds.size === 0 || (e.involvedIds ?? []).some((id) => sourceIds.has(id)))
        );
        const picked =
          candidates.length > 0
            ? req.direction === 'prev'
              ? candidates[candidates.length - 1]
              : candidates[0]
            : req.direction === 'prev'
            ? targetSec.entries[targetSec.entries.length - 1]
            : targetSec.entries[0];
        resolved = { entry: picked, loc: targetSec.location };
      }
    }

    if (!resolved) return;
    const { entry: targetEntry, loc: targetLoc } = resolved;

    if (selectedRegion !== 'all' && targetLoc && selectedRegion !== targetLoc) {
      setSelectedRegion('all');
    }
    if (categoryFilter !== 'all' && targetEntry.category !== categoryFilter) {
      setCategoryFilter('all');
    }
    if (normalizedQuery && !targetEntry.text.toLowerCase().includes(normalizedQuery)) {
      setSearchQuery('');
    }
    if (keyMomentsOnly && !isKeyMomentEntry(targetEntry)) {
      onToggleKeyMomentsOnly();
    }
    if (hideRoutineSustenance && targetEntry.isRoutineSustenance) {
      onToggleHideRoutineSustenance();
    }
    if (spotlightTribute && spotlightMode === 'filter' && !matchesSpotlight(targetEntry)) {
      setSpotlightMode('highlight');
    }
    if (watchlistFilterActive && watchedTributes.length > 0 && !matchesWatchlist(targetEntry)) {
      setWatchlistFilterActive(false);
    }
    if (liveFocusedStoryline && !matchesFocusedStoryline(targetEntry)) {
      setFocusedStoryline(null);
    }

    const targetId = targetEntry.id;
    window.setTimeout(() => {
      const el = document.getElementById(`log-entry-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setFlashEntryId(targetId);
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }
      flashTimeoutRef.current = window.setTimeout(() => {
        setFlashEntryId((curr) => (curr === targetId ? null : curr));
      }, 2400);
    }, 60);
  };

  const hasLocationSections =
    (page.kind === 'day' || page.kind === 'night') &&
    Array.isArray(page.locationSections);

  const visibleIntroEntries = (page.introEntries ?? []).filter(isEntryVisible);
  const isGreenLanternBlackestNightPage =
    page.arenaThemeId === 'green_lantern_oa' &&
    (Boolean(page.startBiomeMapOverlay?.bannerTitle?.includes('BLACKEST NIGHT')) ||
      Boolean(page.biomeMapOverlay?.bannerTitle?.includes('BLACKEST NIGHT')) ||
      page.entries.some((e) =>
        /BLACKEST NIGHT|NEKRON|BRIGHTEST DAY/i.test(e.text)
      ));

  const rawVisibleLocationSections = (page.locationSections ?? [])
    .filter((sec) => selectedRegion === 'all' || sec.location === selectedRegion)
    .map((sec) => ({
      location: sec.location,
      customLabel: sec.customLabel,
      customSubtitle: sec.customSubtitle,
      customBannerKey: sec.customBannerKey,
      entries: sec.entries.filter(isEntryVisible),
    }))
    .filter((sec) => sec.entries.length > 0);

  const visibleLocationSections = isGreenLanternBlackestNightPage
    ? [
        ...rawVisibleLocationSections.filter((s) => s.location !== 'cornucopia'),
        ...rawVisibleLocationSections.filter((s) => s.location === 'cornucopia'),
      ]
    : rawVisibleLocationSections;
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
        <div
          className={`relative w-full transition-[height] duration-300 ease-out ${
            bannerExpanded
              ? 'h-72 sm:h-[26rem] md:h-[32rem] lg:h-[37rem] max-h-[75vh]'
              : 'h-44 sm:h-52'
          }`}
        >
          <PhaseBannerVisual page={page} expanded={bannerExpanded} />
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
              bannerExpanded
                ? 'bg-gradient-to-t from-[#0F1419]/95 via-[#0F1419]/35 to-transparent'
                : 'bg-gradient-to-t from-[#0F1419] via-[#0F1419]/70 to-[#0F1419]/25'
            }`}
          />

          <div className="phase-banner-hero-text absolute inset-0 flex flex-col justify-end p-6">
            <button
              type="button"
              onClick={() => setBannerExpanded(!bannerExpanded)}
              aria-expanded={bannerExpanded}
              title={bannerExpanded ? 'Collapse banner to compact height' : 'Expand banner to view more of the scene'}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#0F1419]/80 hover:bg-[#0F1419]/90 border border-white/20 hover:border-[#D4AF37]/70 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {bannerExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Collapse Banner</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Expand Banner</span>
                </>
              )}
            </button>
            <div className="text-xs text-[#D4AF37] font-medium mb-1 font-mono tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1 pr-36 sm:pr-0">
              <span>Page {currentIndex + 1} · {aliveCount} of {bannerCountRoster.length} Tributes Remaining</span>
              {page.arenaThemeId === 'arctic_station' && (
                <span className="text-[#F472B6] font-semibold">
                  · {assimilatedAliveCount} Assimilated
                </span>
              )}
              {activeBorgCount > 0 && (
                <span className="text-[#4ADE80] font-semibold">
                  · {activeBorgCount} Borg
                </span>
              )}
              {activeBlackLanternCount > 0 && (
                <span className="text-[#E4E4E7] font-semibold">
                  · {activeBlackLanternCount} Black {activeBlackLanternCount === 1 ? 'Lantern' : 'Lanterns'}
                </span>
              )}
              {labyrinthEscapedCount > 0 && (
                <span className="text-[#34D399] font-semibold">
                  · {labyrinthEscapedCount} Escaped
                </span>
              )}
              {hasStartCountRoster && (
                <span
                  className="inline-flex items-center rounded border border-[#2A3441] bg-[#0F1419]/85 overflow-hidden text-[10px] font-sans ml-0.5"
                  role="group"
                  aria-label="Banner tribute count timing"
                >
                  <button
                    type="button"
                    onClick={() => setBannerCountMode('start')}
                    aria-pressed={bannerCountMode === 'start'}
                    title="Show tribute and assimilation counts at the start of this phase (spoiler-free)"
                    className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                      bannerCountMode === 'start'
                        ? 'bg-[#D4AF37]/25 text-[#F5D76E] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#E6ECF2]'
                    }`}
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => setBannerCountMode('end')}
                    aria-pressed={bannerCountMode === 'end'}
                    title="Show tribute and assimilation counts at the end of this phase"
                    className={`px-1.5 py-0.5 border-l border-[#2A3441] transition-colors cursor-pointer ${
                      bannerCountMode === 'end'
                        ? 'bg-[#D4AF37]/25 text-[#F5D76E] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#E6ECF2]'
                    }`}
                  >
                    End
                  </button>
                </span>
              )}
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
      </section>

      {/* Sticky Compact Phase Navigation Bar */}
      <div
        role="region"
        aria-label="Phase navigation controls"
        className="sticky top-16 z-20 px-4 sm:px-5 py-2.5 bg-[#181F26]/95 backdrop-blur-md border border-[#2A3441] rounded-xl shadow-lg space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAutoPlayActive(false);
                setAutoPlayPauseNotice(null);
                onPrevPage();
              }}
              disabled={currentIndex === 0}
              title="Previous phase (Left Arrow)"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>

            <select
              aria-label="Jump to visited phase"
              value={currentIndex}
              onChange={(e) => {
                setAutoPlayActive(false);
                setAutoPlayPauseNotice(null);
                onSelectPage(Number(e.target.value));
              }}
              className="px-2.5 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37] max-w-[190px] sm:max-w-[230px]"
            >
              {pages.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {idx + 1}. {p.title}
                </option>
              ))}
            </select>

            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#94A3B8] pl-1">
              <span>{aliveCount}/{page.rosterSnapshot.length} alive</span>
              {page.arenaThemeId === 'arctic_station' && (
                <span className="text-[#F472B6] font-semibold">
                  · {assimilatedAliveCount} assimilated
                </span>
              )}
              {activeBorgCount > 0 && (
                <span className="text-[#4ADE80] font-semibold">
                  · {activeBorgCount} Borg
                </span>
              )}
              {activeBlackLanternCount > 0 && (
                <span className="text-[#E4E4E7] font-semibold">
                  · {activeBlackLanternCount} Black {activeBlackLanternCount === 1 ? 'Lantern' : 'Lanterns'}
                </span>
              )}
              {labyrinthEscapedCount > 0 && (
                <span className="text-[#34D399] font-semibold">
                  · {labyrinthEscapedCount} escaped
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Play Broadcast Controls */}
            <div ref={autoPlayMenuRef} className="relative inline-flex items-center">
              <button
                type="button"
                onClick={() => {
                  setAutoPlayPauseNotice(null);
                  setAutoPlayActive((v) => !v);
                }}
                aria-pressed={autoPlayActive}
                title={autoPlayActive ? 'Pause Auto-Play (Space)' : 'Start Auto-Play Broadcast Mode (Space)'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-l-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoPlayActive
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#6EE7B7] hover:bg-[#10B981]/30'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC]'
                }`}
              >
                {autoPlayActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#34D399]" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span className="hidden sm:inline">Auto-Play</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAutoPlayMenuOpen((v) => !v)}
                aria-expanded={autoPlayMenuOpen}
                aria-label="Auto-Play settings"
                title="Auto-Play speed, smart pauses & keyboard shortcuts"
                className={`inline-flex items-center px-2 py-1.5 text-xs rounded-r-lg border-y border-r transition-colors cursor-pointer ${
                  autoPlayMenuOpen
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/60'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>

              {autoPlayMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 p-4 rounded-xl bg-[#181F26] border border-[#2A3441] shadow-2xl z-40 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F8FAFC]">
                      Broadcast Auto-Play
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      {(autoPlaySpeedMs / 1000).toFixed(1)}s / phase
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
                    {(
                      [
                        { ms: 1800, label: 'Fast' },
                        { ms: 3500, label: 'Medium' },
                        { ms: 6000, label: 'Slow' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.ms}
                        type="button"
                        onClick={() => setAutoPlaySpeedMs(opt.ms)}
                        className={`px-2 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          autoPlaySpeedMs === opt.ms
                            ? 'bg-[#D4AF37] text-[#0F1419]'
                            : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2 pt-1 border-t border-[#2A3441]">
                    <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pauseOnWatchedDeath}
                        onChange={(e) => setPauseOnWatchedDeath(e.target.checked)}
                        className="accent-[#D4AF37] rounded"
                      />
                      <span>Pause if a watched tribute falls</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pauseOnMajorEvent}
                        onChange={(e) => setPauseOnMajorEvent(e.target.checked)}
                        className="accent-[#D4AF37] rounded"
                      />
                      <span>Pause on Arena Events, Feast &amp; Blood Moon</span>
                    </label>
                  </div>

                  <div className="pt-2 border-t border-[#2A3441] text-[11px] text-[#94A3B8] flex items-center justify-between gap-2">
                    <span>Keys: ← Prev · → Next · Space Play</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Watchlist Picker */}
            <div ref={watchlistPickerRef} className="relative">
              <button
                type="button"
                onClick={() => setWatchlistPickerOpen((v) => !v)}
                aria-expanded={watchlistPickerOpen}
                title="Pin up to 4 tributes to your Watchlist Spotlight bar"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  watchedTributes.length > 0
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#F5D76E]'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC]'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    watchedTributes.length > 0
                      ? 'text-[#D4AF37] fill-[#D4AF37]'
                      : 'text-[#D4AF37]'
                  }`}
                />
                <span className="hidden md:inline">Watch</span>
                {watchedTributes.length > 0 && (
                  <span className="font-mono tabular-nums text-[11px]">
                    {watchedTributes.length}/4
                  </span>
                )}
              </button>

              {watchlistPickerOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 p-3 rounded-xl bg-[#181F26] border border-[#2A3441] shadow-2xl z-40 space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-[#F8FAFC]">
                      Pin Tributes ({watchedTributes.length}/4)
                    </span>
                    {watchedTributes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setWatchedTributeIds([]);
                          setWatchlistFilterActive(false);
                        }}
                        className="text-[11px] text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1 pr-0.5">
                    {page.rosterSnapshot.map((t) => {
                      const pinned = watchedTributeIds.includes(t.id);
                      const disabled = !pinned && watchedTributeIds.length >= 4;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleWatchedTribute(t.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            pinned
                              ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/60 text-[#F8FAFC]'
                              : 'hover:bg-[#0F1419] border border-transparent text-[#CBD5E1]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <TributeAvatar
                              src={t.avatarUrl}
                              name={t.name}
                              nameColor={t.alive ? t.teamColor ?? t.nameColor : undefined}
                              size="xs"
                              grayscale={!t.alive}
                              showFallback
                            />
                            <span className={`truncate ${!t.alive ? 'line-through text-[#64748B]' : ''}`}>
                              D{t.district} · {t.name}
                            </span>
                          </div>
                          <Star
                            className={`w-3.5 h-3.5 shrink-0 ${
                              pinned ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-[#64748B]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {gamemakerModeEnabled && onGamemakerAction && (
              <button
                type="button"
                onClick={() => {
                  setAutoPlayActive(false);
                  setGamemakerPanelOpen(true);
                }}
                title="Open Head Gamemaker Console to control weather, events, and drops"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] bg-[#F59E0B]/15 border border-[#F59E0B]/60 rounded-lg hover:bg-[#F59E0B]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              onClick={() => {
                setAutoPlayActive(false);
                setAutoPlayPauseNotice(null);
                onSkipToNextMajor();
              }}
              title="Advance automatically to the next phase with a death, Blood Moon, or arena event"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Next Death / Event</span>
              <span className="sm:hidden">Skip</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAutoPlayActive(false);
                setAutoPlayPauseNotice(null);
                onSimulateToEnd();
              }}
              title="Simulate all remaining phases directly to Final Results"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Simulate to End</span>
              <span className="sm:hidden">End</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAutoPlayActive(false);
                setAutoPlayPauseNotice(null);
                onContinue();
              }}
              title="Next phase (Right Arrow)"
              className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {autoPlayPauseNotice && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2A3441] text-xs text-[#F5D76E]">
            <span>{autoPlayPauseNotice}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAutoPlayPauseNotice(null);
                  setAutoPlayActive(true);
                }}
                className="text-xs font-semibold text-[#34D399] hover:underline cursor-pointer"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => setAutoPlayPauseNotice(null)}
                aria-label="Dismiss notice"
                className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tribute Watchlist Spotlight Bar */}
      {watchedTributes.length > 0 && (
        <section
          aria-label="Watched tributes spotlight"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
              <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
              <span className="font-semibold text-[#F8FAFC]">Tribute Watchlist</span>
              <span aria-hidden="true" className="text-[#64748B]">·</span>
              <span className="font-mono tabular-nums text-[#94A3B8]">
                {watchedTributes.filter((t) => t.alive).length}/{watchedTributes.length} Alive
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWatchlistFilterActive((v) => !v)}
                aria-pressed={watchlistFilterActive}
                className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  watchlistFilterActive
                    ? 'bg-[#D4AF37] text-[#0F1419] border-[#D4AF37] font-semibold'
                    : 'bg-[#0F1419] text-[#CBD5E1] border-[#2A3441] hover:border-[#D4AF37]/60'
                }`}
              >
                {watchlistFilterActive ? 'Showing Watched Only' : 'Filter Chronicle'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWatchedTributeIds([]);
                  setWatchlistFilterActive(false);
                }}
                className="px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {watchedTributes.map((t) => {
              const liveColor = t.alive ? t.teamColor ?? t.nameColor : undefined;
              return (
                <div
                  key={t.id}
                  className={`p-3 rounded-lg border transition-colors flex items-start justify-between gap-2.5 ${
                    t.alive
                      ? 'bg-[#0F1419] border-[#2A3441] hover:border-[#D4AF37]/50'
                      : 'bg-[#0F1419]/60 border-[#2A3441]/60 opacity-80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleInspectTribute(t.id, t)}
                    className="flex items-start gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <TributeAvatar
                      src={t.avatarUrl}
                      name={t.name}
                      nameColor={liveColor}
                      size="sm"
                      grayscale={!t.alive}
                      showFallback
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <span
                          className={`truncate ${liveColor ? 'tribute-ink' : ''} ${
                            !t.alive ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'
                          }`}
                          style={
                            liveColor
                              ? (getTributeInkStyle(liveColor) as React.CSSProperties)
                              : undefined
                          }
                        >
                          {t.name}
                        </span>
                        <span className="text-[11px] font-mono text-[#94A3B8] shrink-0">
                          D{t.district}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#94A3B8] truncate">
                        {t.alive
                          ? `${getTributeDisplayLocation(page.arenaThemeId, t)} · ${t.kills} K`
                          : `Fallen · ${t.kills} K`}
                      </div>
                      <div className="text-[11px] truncate text-[#CBD5E1]">
                        {t.alive
                          ? t.powerName
                            ? `${t.powerName}${t.secondaryPowerName ? ` + ${t.secondaryPowerName}` : ''} (Lv ${t.powerLevel ?? 0})`
                            : t.weaponName
                          : t.causeOfDeath ?? 'Eliminated'}
                      </div>
                      {t.alive && t.injuryCount > 0 && (
                        <div className="text-[11px] text-[#F59E0B] truncate">
                          {t.injuryCount} {t.injuryCount === 1 ? 'injury' : 'injuries'} ({t.injuryLabels[0]})
                        </div>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWatchedTribute(t.id)}
                    aria-label={`Remove ${t.name} from watchlist`}
                    title="Unpin from watchlist"
                    className="p-1 text-[#64748B] hover:text-[#F8FAFC] cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Live Arena Map Widget (shown on active arena pages) */}
      {page.kind !== 'fallen' && page.kind !== 'training' && (
        <LiveArenaMap
          roster={page.rosterSnapshot}
          teams={page.teamsSnapshot ?? []}
          startRoster={page.startRosterSnapshot}
          startTeams={page.startTeamsSnapshot}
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
          kaijuMapState={page.kaijuMapState}
          biomeMapOverlay={page.biomeMapOverlay}
          startBiomeMapOverlay={page.startBiomeMapOverlay}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
          tributeGlowsById={pageTributeGlowsById}
          startGlowsById={startOfPhaseGlowsById}
          onInspectTribute={handleInspectTribute}
          onInspectBoss={handleInspectBoss}
          allPages={pages}
          currentPageIndex={currentIndex}
        />
      )}

      {/* Superpower / Lantern Ring / Elemental Origin Stories / Dragon Taming / Starter Monster / Mixed Gimmicks Manifest */}
      {page.isOriginStoriesPage &&
        (page.isMixedGimmicksPage ||
          page.rosterSnapshot.some((r) => r.powerName || r.partnerMonsterName || r.assignedGimmickLabel)) && (() => {
          const isMixedRoster = Boolean(page.isMixedGimmicksPage || (page.gimmickRosterSummary && page.gimmickRosterSummary.length > 0));
          const summaryBuckets = page.gimmickRosterSummary ?? [];
          const activeGimmickFilter =
            gimmickFilter === 'all' || summaryBuckets.some((b) => b.id === gimmickFilter)
              ? gimmickFilter
              : 'all';
          const filteredTributes = page.rosterSnapshot.filter((r) => {
            if (activeGimmickFilter === 'all') return true;
            if (activeGimmickFilter === 'normal') {
              return !r.assignedGimmickIds || r.assignedGimmickIds.length === 0;
            }
            return Boolean(r.assignedGimmickIds?.includes(activeGimmickFilter as never));
          });
          return (
            <section className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <h2 className="text-base font-bold text-[#F8FAFC]">
                    {isMixedRoster
                      ? 'Starting Gimmicks & Origins Roster'
                      : page.arenaThemeId === 'monster_tamer' || page.isMonsterStarterPage
                      ? 'Containment Sanctuary — Starter Monster Manifest'
                      : page.arenaThemeId === 'dragon_rider_peaks'
                      ? 'Bonded Dragons & Taming Manifest'
                      : 'Tribute Powers & Origin Manifest'}
                  </h2>
                </div>
                <span className="text-xs text-[#94A3B8]">
                  {isMixedRoster
                    ? 'Every tribute’s starting gimmick, power set, companion, or training assigned for this Games — click any card to inspect'
                    : page.arenaThemeId === 'monster_tamer' || page.isMonsterStarterPage
                    ? 'Starters match tribute stats, traits & type affinity — build up to 6 monsters, capture 96 species (incl. 12 Legendaries), challenge 4 Blood-Pit Gyms, and execute defeated tamers'
                    : page.arenaThemeId === 'dragon_rider_peaks'
                    ? 'Bonded dragons replace standard weapons, feature unique strengths & weaknesses, and evolve through battle'
                    : 'Power Levels (0–12) bolster combat and can awaken or evolve mid-game'}
                </span>
              </div>

              {isMixedRoster && summaryBuckets.length > 0 && (
                <div className="px-5 py-3 border-b border-[#2A3441] bg-[#0F1419]/60 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGimmickFilter('all')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                      activeGimmickFilter === 'all'
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#FDE68A]'
                        : 'bg-[#181F26] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>All Tributes</span>
                    <span className="font-mono text-[10px] opacity-80">({page.rosterSnapshot.length})</span>
                  </button>
                  {summaryBuckets.map((bucket) => {
                    const isSelected = activeGimmickFilter === bucket.id;
                    return (
                      <button
                        key={bucket.id}
                        type="button"
                        onClick={() => setGimmickFilter(bucket.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1E293B] border-[#F8FAFC]/60 text-[#F8FAFC]'
                            : 'bg-[#181F26] border-[#2A3441] text-[#CBD5E1] hover:border-[#475569]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: bucket.accentHex }}
                        />
                        <span>{bucket.label}</span>
                        <span className="font-mono text-[10px] text-[#94A3B8]">({bucket.count})</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5">
                {filteredTributes.map((r) => {
                  const elVis = r.partnerMonsterElement ? getElementVisual(r.partnerMonsterElement) : null;
                  const secVis = r.partnerMonsterSecondaryElement ? getElementVisual(r.partnerMonsterSecondaryElement) : null;
                  const gimmickBadgeColor = r.assignedGimmickBadgeColor ?? '#64748B';
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleInspectTribute(r.id, r)}
                      className="text-left p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/60 transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <TributeAvatar src={r.avatarUrl} name={r.name} size="xs" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F8FAFC] truncate">{r.name}</div>
                            <div className="text-[10px] font-mono text-[#94A3B8]">
                              District {r.district}
                              {r.partnerMonsterRarity
                                ? ` · ${r.partnerMonsterRarity}`
                                : r.dragonClass
                                ? ` · ${r.dragonClass}`
                                : r.comicAlignment
                                ? ` · ${r.comicAlignment === 'hero' ? 'Hero' : r.comicAlignment === 'villain' ? 'Villain' : 'Anti-Hero'}`
                                : ''}
                            </div>
                          </div>
                        </div>
                        {isMixedRoster && r.assignedGimmickLabel ? (
                          <span
                            className="px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 max-w-[140px] truncate"
                            style={{
                              borderColor: `${gimmickBadgeColor}80`,
                              backgroundColor: `${gimmickBadgeColor}20`,
                              color: '#F8FAFC',
                            }}
                            title={r.assignedGimmickLabel}
                          >
                            {r.assignedGimmickLabel}
                          </span>
                        ) : elVis ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${elVis.pillClass}`}
                              title={r.partnerMonsterElement}
                            >
                              <MonsterElementIcon element={r.partnerMonsterElement!} className="w-3 h-3" />
                              <span>{r.partnerMonsterElement}</span>
                            </span>
                            {secVis && (
                              <span
                                className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded border text-[9px] font-mono font-bold ${secVis.pillClass}`}
                                title={r.partnerMonsterSecondaryElement}
                              >
                                <MonsterElementIcon element={r.partnerMonsterSecondaryElement!} className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[11px] font-mono font-bold text-[#F5D76E] shrink-0">
                            Lv {r.powerLevel ?? 0}/12
                          </span>
                        )}
                      </div>

                      {isMixedRoster && r.assignedGimmickSummary && (
                        <p className="text-[11px] text-[#CBD5E1] leading-snug">
                          {r.assignedGimmickSummary}
                        </p>
                      )}

                      {(r.partnerMonsterName || r.dragonName || r.powerName) && (
                        <div className="text-xs font-semibold text-[#38BDF8]">
                          {r.partnerMonsterName ? (
                            <>
                              <span style={{ color: elVis?.color ?? '#F87171' }}>{r.partnerMonsterName}</span>
                              {r.partnerMonsterEpithet && (
                                <span className="text-[#94A3B8] font-normal"> — {r.partnerMonsterEpithet}</span>
                              )}
                            </>
                          ) : r.dragonName ? (
                            <>
                              <span className="text-[#F59E0B]">{r.dragonName}</span>
                              <span className="text-[#94A3B8] font-normal"> — {r.powerName}</span>
                            </>
                          ) : (
                            <>
                              {r.powerName ?? 'Unpowered'}
                              {r.powerLevel && r.powerLevel > 0 && isMixedRoster ? (
                                <span className="text-[#F5D76E] font-mono text-[10px] ml-1.5">Lv {r.powerLevel}/12</span>
                              ) : null}
                              {r.secondaryPowerName ? (
                                <span className="text-[#C084FC]"> + {r.secondaryPowerName}</span>
                              ) : null}
                            </>
                          )}
                        </div>
                      )}

                      {r.partnerMonsterStats ? (
                        <div className="space-y-1 text-[10.5px] leading-snug">
                          {(() => {
                            const lead = r.monsterParty?.[0];
                            const desc = lead ? getMonsterStageDescription(lead.speciesId, lead.stage) : null;
                            return desc ? (
                              <p className="text-[#94A3B8] italic line-clamp-2">{desc}</p>
                            ) : null;
                          })()}
                          <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#FCA5A5]">ATK {r.partnerMonsterStats.atk}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#93C5FD]">DEF {r.partnerMonsterStats.def}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#6EE7B7]">SPD {r.partnerMonsterStats.spd}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#C4B5FD]">SPEC {r.partnerMonsterStats.spec}</span>
                          </div>
                          {r.partnerMonsterSignatureMove && (
                            <p className="text-[#FDE68A]">
                              <span className="font-semibold">Signature:</span> {r.partnerMonsterSignatureMove}
                            </p>
                          )}
                          {r.partnerMonsterMechanicName && (
                            <p className="text-[#CBD5E1] line-clamp-2">
                              <span className="font-semibold text-[#38BDF8]">{r.partnerMonsterMechanicName}:</span> {r.partnerMonsterMechanicDesc}
                            </p>
                          )}
                          {r.partnerMonsterStrengths && (
                            <p className="text-[#6EE7B7] line-clamp-1">
                              <span className="font-semibold">+</span> {r.partnerMonsterStrengths}
                            </p>
                          )}
                          {r.partnerMonsterWeaknesses && (
                            <p className="text-[#FCA5A5] line-clamp-1">
                              <span className="font-semibold">−</span> {r.partnerMonsterWeaknesses}
                            </p>
                          )}
                        </div>
                      ) : r.dragonStrengths ? (
                        <div className="space-y-0.5 text-[10.5px] leading-snug">
                          <p className="text-[#6EE7B7] line-clamp-2">
                            <span className="font-semibold">Strengths:</span> {r.dragonStrengths}
                          </p>
                          {r.dragonWeaknesses && (
                            <p className="text-[#FCA5A5] line-clamp-2">
                              <span className="font-semibold">Weaknesses:</span> {r.dragonWeaknesses}
                            </p>
                          )}
                        </div>
                      ) : (
                        r.powerDescription && !isMixedRoster && (
                          <p className="text-[11px] text-[#94A3B8] leading-snug line-clamp-2">
                            {r.powerDescription}
                          </p>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })()}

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
                    onClick={() => handleInspectTribute(entry.tributeId)}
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
                        className={
                          rosterById.get(d.tributeId)?.isWhiteLantern ||
                          rosterById.get(d.tributeId)?.lanternColor === 'White'
                            ? 'tribute-avatar-white-lantern-pulse'
                            : undefined
                        }
                      />
                      <div>
                        <button
                          type="button"
                          onClick={() => handleInspectTribute(d.tributeId)}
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
                    themeId={activeSiteThemeId}
                    roster={page.rosterSnapshot}
                    rosterById={rosterById}
                    sortedRosterByLongestName={sortedRosterByLongestName}
                    deathMap={deathRevealMap}
                    flashHighlight={flashEntryId === entry.id}
                    onInspectTribute={handleInspectTribute}
                    onInspectCompanion={handleInspectCompanion}
                    onInspectNpcAlly={handleInspectNpcAlly}
                    onInspectBoss={handleInspectBoss}
                    onJumpToNarrativeLink={handleJumpToNarrativeLink}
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
                      onClick={() => handleInspectTribute(r.id)}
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
                          ? `${getTributeDisplayLocation(page.arenaThemeId, r)} · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}${r.armorName !== 'None' ? ` · ${r.armorName}` : ''}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.injuryCount > 0 ? ` · ${r.injuryCount} critical ${r.injuryCount === 1 ? 'injury' : 'injuries'}${r.injuryLabels.length > 0 ? ` (${r.injuryLabels.join(', ')})` : ''}` : ''}`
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
                  {isGodzillaBiome && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chronicleTab === 'kaiju_ledger'}
                      onClick={() => setChronicleTab('kaiju_ledger')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        chronicleTab === 'kaiju_ledger'
                          ? 'bg-[#38BDF8] text-[#0F1419]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>Kaiju Ledger</span>
                      {kaijuLedger && (
                        <span
                          className={`font-mono tabular-nums text-[11px] ${
                            chronicleTab === 'kaiju_ledger'
                              ? 'text-[#0F1419]/80'
                              : kaijuLedger.activeGuestKaiju
                              ? 'text-[#F59E0B]'
                              : 'text-[#38BDF8]'
                          }`}
                        >
                          · {kaijuLedger.activeGuestKaiju ? '2 active' : kaijuLedger.godzillaAlive ? '1 active' : `${kaijuLedger.crossfireHistory.length} clashes`}
                        </span>
                      )}
                    </button>
                  )}
                </div>

                {chronicleTab === 'chronicle' && (
                  <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                    {visibleCount} {visibleCount === 1 ? 'event' : 'events'}
                    {hiddenCount > 0 ? ` · ${hiddenCount} hidden` : ''}
                  </span>
                )}
              </div>

              {chronicleTab === 'chronicle' && (() => {
                const activeFilterCount =
                  (searchQuery.trim() ? 1 : 0) +
                  (spotlightTributeId ? 1 : 0) +
                  (categoryFilter !== 'all' ? 1 : 0) +
                  (hideRoutineSustenance ? 1 : 0) +
                  (keyMomentsOnly ? 1 : 0);
                return (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFiltersOpen((v) => !v)}
                      aria-expanded={filtersOpen}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        filtersOpen || activeFilterCount > 0
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                          : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Filter Log</span>
                      {activeFilterCount > 0 && (
                        <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#0F1419] font-bold">
                          {activeFilterCount}
                        </span>
                      )}
                      {filtersOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {hasActiveFilters && !filtersOpen && (
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="text-xs font-medium text-[#D4AF37] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>

            {chronicleTab === 'storylines' ? (
              <StorylinesPanel
                storylines={storylines}
                rosterById={rosterById}
                onInspectTribute={(tid) => handleInspectTribute(tid)}
                onFocusStoryline={(arc) => {
                  setFocusedStoryline(arc);
                  setChronicleTab('chronicle');
                }}
              />
            ) : chronicleTab === 'kaiju_ledger' && isGodzillaBiome ? (
              <KaijuLedgerPanel
                ledger={kaijuLedger}
                onInspectTribute={(tid) => handleInspectTribute(tid)}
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

            {/* Collapsible Log Filter Drawer */}
            {filtersOpen && (
            <div className="p-3.5 rounded-xl bg-[#0F1419]/75 border border-[#2A3441] space-y-3">
              <div className="flex flex-wrap items-center gap-2 pb-2.5 border-b border-[#2A3441]/70">
                <button
                  type="button"
                  onClick={onToggleHideRoutineSustenance}
                  aria-pressed={hideRoutineSustenance}
                  title="Hide routine messages about hunting for food/water, purifying supplies, eating/drinking, and rationing"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hideRoutineSustenance
                      ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                      : 'bg-[#181F26] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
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
                      : 'bg-[#181F26] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {keyMomentsOnly ? 'Key Moments Active' : 'Key Moments Only'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Search input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chronicle by name or keyword..."
                    className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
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
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]"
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
                        onClick={() => handleInspectTribute(spotlightTribute.id)}
                        className="p-1.5 rounded-lg border border-[#2A3441] bg-[#181F26] text-[#CBD5E1] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 shrink-0 cursor-pointer"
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
                          : 'bg-[#181F26] text-[#94A3B8] border-[#2A3441] hover:text-[#F8FAFC] hover:border-[#475569]'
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
            )}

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
                        themeId={activeSiteThemeId}
                        roster={page.rosterSnapshot}
                        rosterById={rosterById}
                        sortedRosterByLongestName={sortedRosterByLongestName}
                        deathMap={deathRevealMap}
                        flashHighlight={flashEntryId === entry.id}
                        onInspectTribute={handleInspectTribute}
                        onInspectCompanion={handleInspectCompanion}
                        onInspectNpcAlly={handleInspectNpcAlly}
                        onInspectBoss={handleInspectBoss}
                        onJumpToNarrativeLink={handleJumpToNarrativeLink}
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
                    {section.customBannerKey && (
                      <div className="relative h-24 sm:h-28 w-full overflow-hidden border-b border-[#2A3441]">
                        <BannerPreviewByKey
                          bannerKey={section.customBannerKey}
                          isNight={page.kind === 'night'}
                          alt={section.customLabel ?? getThemeLocationLabel(page.arenaThemeId, section.location)}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1419]/90 via-[#0F1419]/25 to-transparent pointer-events-none" />
                        <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                              <h3 className="text-sm font-bold text-[#F8FAFC] truncate drop-shadow">
                                {section.customLabel ?? getThemeLocationLabel(page.arenaThemeId, section.location)}
                              </h3>
                            </div>
                            {section.customSubtitle && (
                              <p className="text-[11px] text-[#CBD5E1] truncate mt-0.5 drop-shadow">
                                {section.customSubtitle}
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-mono tabular-nums text-[#E2E8F0] bg-[#0F1419]/75 px-2 py-0.5 rounded border border-[#2A3441] shrink-0">
                            {section.entries.length}{' '}
                            {section.entries.length === 1 ? 'event' : 'events'}
                          </span>
                        </div>
                      </div>
                    )}
                    {!section.customBannerKey && (
                      <div className="px-4 py-2.5 bg-[#131920] border-b border-[#2A3441] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#F8FAFC] truncate">
                              {section.customLabel ?? getThemeLocationLabel(page.arenaThemeId, section.location)}
                            </h3>
                            {section.customSubtitle && (
                              <p className="text-[11px] text-[#94A3B8] truncate">
                                {section.customSubtitle}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-[#94A3B8] shrink-0">
                          {section.entries.length}{' '}
                          {section.entries.length === 1 ? 'event' : 'events'}
                        </span>
                      </div>
                    )}
                    <div className="px-4 py-2 divide-y divide-[#2A3441]">
                      {section.entries.map((entry) => (
                        <LogEntryRow
                          key={entry.id}
                          entry={entry}
                          page={page}
                          themeId={activeSiteThemeId}
                          roster={page.rosterSnapshot}
                          rosterById={rosterById}
                          sortedRosterByLongestName={sortedRosterByLongestName}
                          deathMap={deathRevealMap}
                          flashHighlight={flashEntryId === entry.id}
                          onInspectTribute={handleInspectTribute}
                          onInspectCompanion={handleInspectCompanion}
                          onInspectNpcAlly={handleInspectNpcAlly}
                          onInspectBoss={handleInspectBoss}
                          onJumpToNarrativeLink={handleJumpToNarrativeLink}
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
                        themeId={activeSiteThemeId}
                        roster={page.rosterSnapshot}
                        rosterById={rosterById}
                        sortedRosterByLongestName={sortedRosterByLongestName}
                        deathMap={deathRevealMap}
                        flashHighlight={flashEntryId === entry.id}
                        onInspectTribute={handleInspectTribute}
                        onInspectCompanion={handleInspectCompanion}
                        onInspectNpcAlly={handleInspectNpcAlly}
                        onInspectBoss={handleInspectBoss}
                        onJumpToNarrativeLink={handleJumpToNarrativeLink}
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
                    themeId={activeSiteThemeId}
                    roster={page.rosterSnapshot}
                    rosterById={rosterById}
                    sortedRosterByLongestName={sortedRosterByLongestName}
                    deathMap={deathRevealMap}
                    flashHighlight={flashEntryId === entry.id}
                    onInspectTribute={handleInspectTribute}
                    onInspectCompanion={handleInspectCompanion}
                    onInspectNpcAlly={handleInspectNpcAlly}
                    onInspectBoss={handleInspectBoss}
                    onJumpToNarrativeLink={handleJumpToNarrativeLink}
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

          {/* Arena Standings Snapshot (Open by default at Start of Phase — zero spoilers) */}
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
                  {standingsViewMode === 'start'
                    ? 'Status at start of this phase (no spoilers)'
                    : 'Status & activity highlights by end of this phase'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                  {standingsAliveCount} Alive
                </span>
                {standingsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#CBD5E1]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#CBD5E1]" />
                )}
              </div>
            </button>

            {standingsOpen && (
              <div className="p-5 space-y-4">
                <div className="space-y-2.5 pb-3 border-b border-[#2A3441]">
                  <div
                    role="group"
                    aria-label="Arena Standings phase timing"
                    className="grid grid-cols-2 rounded-lg border border-[#2A3441] bg-[#0F1419] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setStandingsViewMode('start')}
                      aria-pressed={standingsViewMode === 'start'}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        standingsViewMode === 'start'
                          ? 'bg-[#D4AF37] text-[#0F1419]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      Start of Phase
                    </button>
                    <button
                      type="button"
                      onClick={() => setStandingsViewMode('end')}
                      aria-pressed={standingsViewMode === 'end'}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        standingsViewMode === 'end'
                          ? 'bg-[#D4AF37] text-[#0F1419]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      End of Phase
                    </button>
                  </div>

                  {/* Unified Side Rail Tabs */}
                  <div
                    role="tablist"
                    aria-label="Arena Side Rail Views"
                    className="grid grid-cols-4 gap-1 rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5"
                  >
                    {(
                      [
                        { id: 'standings', label: 'Tributes', count: standingsAliveCount },
                        { id: 'teams', label: 'Teams', count: standingsTeams.length },
                        { id: 'romances', label: 'Love', count: standingsRomances.length },
                        {
                          id: 'locations',
                          label: 'Zones',
                          count:
                            page.arenaThemeId === 'original_capitol_arena'
                              ? 1
                              : LOCATION_ORDER.length,
                        },
                      ] as const
                    ).map((tab) => {
                      const active = sideRailTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSideRailTab(tab.id)}
                          className={`px-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer flex flex-col items-center leading-tight ${
                            active
                              ? 'bg-[#D4AF37] text-[#0F1419]'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              active ? 'text-[#0F1419]/80' : 'text-[#64748B]'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {sideRailTab === 'standings' && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                        {visibleStandings.length} shown
                        {hideDeadTributes && standingsDeadCount > 0
                          ? ` · ${standingsDeadCount} hidden`
                          : ''}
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
                  )}
                </div>

                {sideRailTab === 'standings' && (
                visibleStandings.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-2">
                    No living tributes remaining.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
                    {visibleStandings.map((r) => {
                      const isSpotlit = spotlightTributeId === r.id;
                      const glowColors = standingsGlowsById.get(r.id) ?? [];
                      const activeColor = r.alive
                        ? r.teamColor ?? r.nameColor
                        : undefined;
                      const cardGlow = getCardGlowPresentation(glowColors, {
                        neutralClass: 'border-[#2A3441]/60 bg-[#0F1419]/45',
                        tributeColor: activeColor,
                        isPreviouslyDead: !r.alive,
                      });
                      const avatarGlow = getAvatarGlowPresentation(glowColors, {
                        tributeColor: activeColor,
                        isPreviouslyDead: !r.alive,
                      });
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
                            isSpotlit ? 'ring-1 ring-[#D4AF37]' : ''
                          }`}
                        >
                          <div className="min-w-0 flex items-start gap-2 flex-1">
                            <TributeAvatar
                              src={r.avatarUrl}
                              name={r.name}
                              nameColor={activeColor}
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
                                  style={
                                    !isSpotlit && activeColor
                                      ? (getTributeInkStyle(activeColor) as React.CSSProperties)
                                      : undefined
                                  }
                                  className={`font-semibold truncate text-left hover:underline transition-colors cursor-pointer ${
                                    isSpotlit
                                      ? 'text-[#D4AF37]'
                                      : activeColor
                                      ? 'tribute-ink'
                                      : ''
                                  }`}
                                  title="Click to spotlight in chronicle"
                                >
                                  D{r.district} · {r.name}
                                </button>
                                {!r.alive && !glowColors.includes('death') && (
                                  <TombstoneIcon className="w-3 h-3 shrink-0 text-[#94A3B8]" />
                                )}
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
                                {r.isAssimilatedThing && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#D946EF]/20 border border-[#E879F9]/70 text-[9px] font-mono font-bold uppercase tracking-wider text-[#F0ABFC] shrink-0"
                                    title={
                                      r.alive
                                        ? 'Unexposed Thing — masquerading as a living tribute (magenta glow on Arena Map)'
                                        : r.thingUntracked
                                        ? 'Exposed Thing that won its fight and escaped into the ice — no longer tracked as a tribute'
                                        : 'Exposed Thing — incinerated / eliminated'
                                    }
                                  >
                                    {r.thingUntracked ? 'Escaped Thing' : 'Thing'}
                                  </span>
                                )}
                                {r.alive && r.arcticClearedHuman && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#10B981]/15 border border-[#34D399]/55 text-[9px] font-mono font-bold uppercase tracking-wider text-[#6EE7B7] shrink-0"
                                    title="Verified Human via heated-wire blood test (reduced paranoia suspicion)"
                                  >
                                    Cleared
                                  </span>
                                )}
                                {r.alive && r.arcticQuarantined && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#F59E0B]/20 border border-[#FBBF24]/65 text-[9px] font-mono font-bold uppercase tracking-wider text-[#FDE68A] shrink-0"
                                    title="Tied up in Outpost 31 Quarantine awaiting blood test"
                                  >
                                    Quarantined
                                  </span>
                                )}
                                {r.partnerMonsterElement ? (() => {
                                  const leadVis = getElementVisual(r.partnerMonsterElement);
                                  const party = r.monsterParty ?? [];
                                  const standingCount = party.filter((m) => m.alive).length;
                                  const totalOrbs = (r.captureOrbs?.snare ?? 0) + (r.captureOrbs?.dread ?? 0) + (r.captureOrbs?.apex ?? 0);
                                  return (
                                    <>
                                      <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono font-bold shrink-0 ${leadVis.pillClass}`}
                                        title={`Lead Monster: ${r.partnerMonsterName} (Lv.${r.partnerMonsterLevel ?? 1} ${r.partnerMonsterRarity ?? ''} ${r.partnerMonsterElement}${r.partnerMonsterSecondaryElement ? `/${r.partnerMonsterSecondaryElement}` : ''})`}
                                      >
                                        <MonsterElementIcon element={r.partnerMonsterElement} className="w-3 h-3 shrink-0" />
                                        <span>{r.partnerMonsterName} Lv.{r.partnerMonsterLevel ?? 1}</span>
                                      </span>
                                      {party.length > 0 && (
                                        <span
                                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#0F1419] border border-[#2A3441] text-[9px] font-mono text-[#CBD5E1] shrink-0"
                                          title={`Monster Squad (${standingCount}/${party.length} standing, max 6): ${party.map((m) => `${m.name} Lv.${m.level} (${m.element}${m.alive ? '' : ' KO'})`).join(', ')}`}
                                        >
                                          {party.map((m) => {
                                            const mVis = getElementVisual(m.element);
                                            const mDesc = getMonsterStageDescription(m.speciesId, m.stage);
                                            return (
                                              <span
                                                key={m.uid}
                                                className={`inline-flex items-center ${m.alive ? mVis.textClass : 'opacity-35 text-[#64748B]'}`}
                                                title={`${m.name} Lv.${m.level} (${m.rarity} ${m.element}${m.secondaryElement ? `/${m.secondaryElement}` : ''})${m.alive ? '' : ' — KO'}${mDesc ? ` — ${mDesc}` : ''}`}
                                              >
                                                <MonsterElementIcon element={m.element} className="w-2.5 h-2.5" />
                                              </span>
                                            );
                                          })}
                                          <span className="ml-0.5 text-[#94A3B8]">{party.length}/6</span>
                                        </span>
                                      )}
                                      {r.captureOrbs && (
                                        <span
                                          className="px-1.5 py-0.5 rounded bg-[#1E293B] border border-[#334155] text-[9px] font-mono text-[#CBD5E1] shrink-0"
                                          title={`Capture Orbs: ${r.captureOrbs.snare ?? 0} Snare · ${r.captureOrbs.dread ?? 0} Dread · ${r.captureOrbs.apex ?? 0} Apex (${totalOrbs} total)`}
                                        >
                                          Orbs {r.captureOrbs.snare ?? 0}S/{r.captureOrbs.dread ?? 0}D/{r.captureOrbs.apex ?? 0}A
                                        </span>
                                      )}
                                      {(r.bloodBadges?.length ?? 0) > 0 && (
                                        <span
                                          className="px-1.5 py-0.5 rounded bg-[#DC2626]/20 border border-[#EF4444]/60 text-[9px] font-mono font-bold text-[#FCA5A5] shrink-0"
                                          title={`Blood-Pit Gym Badges: ${r.bloodBadges!.join(', ')}`}
                                        >
                                          {r.bloodBadges!.length} Badge{r.bloodBadges!.length > 1 ? 's' : ''}
                                        </span>
                                      )}
                                    </>
                                  );
                                })() : r.powerName ? (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[9px] font-mono font-bold text-[#7DD3FC] shrink-0"
                                    title={`${r.powerName}${r.secondaryPowerName ? ` + ${r.secondaryPowerName}` : ''} (Power Lv ${r.powerLevel ?? 0}/12): ${r.powerDescription ?? ''}`}
                                  >
                                    Lv {r.powerLevel ?? 0}{r.secondaryPowerName ? ' · 2×' : ''}
                                  </span>
                                ) : null}
                                {r.comicAlignment && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                                      r.comicAlignment === 'hero'
                                        ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
                                        : r.comicAlignment === 'villain'
                                        ? 'bg-[#EF4444]/15 border-[#EF4444]/50 text-[#FCA5A5]'
                                        : 'bg-[#A855F7]/15 border-[#C084FC]/50 text-[#E9D5FF]'
                                    }`}
                                    title={`Comic Alignment: ${r.comicAlignment === 'hero' ? 'Hero' : r.comicAlignment === 'villain' ? 'Villain' : 'Anti-Hero'}`}
                                  >
                                    {r.comicAlignment === 'hero'
                                      ? 'Hero'
                                      : r.comicAlignment === 'villain'
                                      ? 'Villain'
                                      : 'Anti-Hero'}
                                  </span>
                                )}
                                {r.comicArtifactName && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#F59E0B]/20 border border-[#FBBF24]/60 text-[9px] font-mono font-bold text-[#FDE68A] shrink-0"
                                    title={`Equipped Iconic Relic: ${r.comicArtifactName} — ${r.comicArtifactDesc ?? ''}`}
                                  >
                                    {r.comicArtifactName}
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
                                {!r.partnerMonsterElement && r.biomeUniqueItems && r.biomeUniqueItems.slice(0, 2).map((item, ui) => (
                                  <span
                                    key={`bitem_${ui}`}
                                    className="px-1.5 py-0.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[9px] font-mono font-bold text-[#7DD3FC] shrink-0"
                                    title={item.detail ? `${item.label} (${item.detail})` : item.label}
                                  >
                                    {item.label}{item.detail ? ` (${item.detail})` : ''}
                                  </span>
                                ))}
                                {!r.partnerMonsterElement && r.biomeTags && (() => {
                                  const shownItemLabels = new Set(
                                    (r.biomeUniqueItems ?? [])
                                      .slice(0, 2)
                                      .map((it) => it.label.toLowerCase().trim())
                                  );
                                  const dedupedTags = r.biomeTags.filter((tag) => {
                                    const norm = tag.toLowerCase().trim();
                                    if (shownItemLabels.has(norm)) return false;
                                    for (const lbl of shownItemLabels) {
                                      if (lbl.startsWith(norm) || norm.startsWith(lbl)) return false;
                                    }
                                    return true;
                                  });
                                  return dedupedTags.slice(0, 2).map((tag, ti) => (
                                    <span
                                      key={`btag_${ti}`}
                                      className="px-1.5 py-0.5 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/55 text-[9px] font-mono font-bold text-[#FDE68A] shrink-0"
                                    >
                                      {tag}
                                    </span>
                                  ));
                                })()}
                              </div>
                              <div className="text-[#94A3B8] mt-0.5 truncate">
                                {r.alive
                                  ? `${getTributeDisplayLocation(page.arenaThemeId, r)}${!r.partnerMonsterElement && r.powerName ? ` · ${r.powerName}${r.secondaryPowerName ? ` + ${r.secondaryPowerName}` : ''}` : ''}${!r.partnerMonsterElement && r.weaponName !== 'Fists' && r.weaponName !== r.powerName ? ` · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}` : r.partnerMonsterElement || r.powerName ? '' : ` · ${r.weaponName}`}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.teamLeaderName ? ` · Team ${r.teamLeaderName}` : ''}`
                                  : r.stBorgDroneActive
                                  ? `Active Borg Drone · ${getTributeDisplayLocation(page.arenaThemeId, r)}`
                                  : r.isBlackLanternActive
                                  ? `Active Black Lantern · ${getTributeDisplayLocation(page.arenaThemeId, r)}`
                                  : r.thingUntracked
                                  ? `Escaped Thing · No longer tracked as a tribute`
                                  : r.isAssimilatedThing
                                  ? `Exposed Thing · ${r.causeOfDeath ?? 'Eliminated'}`
                                  : `Deceased · ${r.causeOfDeath ?? 'Killed'}`}
                              </div>
                              {r.alive && r.injuryCount > 0 && (
                                <div className="text-[#F59E0B] mt-0.5 leading-snug">
                                  {r.injuryCount} critical {r.injuryCount === 1 ? 'injury' : 'injuries'} ({r.injuryLabels.join(', ')})
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-mono tabular-nums text-right mr-0.5">
                              {r.kills} K
                              {(r.randomEnemyKills ?? 0) > 0 && (
                                <span
                                  className="ml-1 text-[10px] text-[#38BDF8]"
                                  title={
                                    r.randomEnemyKillsByType && Object.keys(r.randomEnemyKillsByType).length > 0
                                      ? Object.entries(r.randomEnemyKillsByType)
                                          .map(([name, cnt]) => `${name} ×${cnt}`)
                                          .join(', ')
                                      : `${r.randomEnemyKills} special / boss kills`
                                  }
                                >
                                  +{r.randomEnemyKills}★
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleWatchedTribute(r.id)}
                              disabled={!watchedTributeIds.includes(r.id) && watchedTributeIds.length >= 4}
                              title={
                                watchedTributeIds.includes(r.id)
                                  ? `Unpin ${r.name} from Watchlist`
                                  : watchedTributeIds.length >= 4
                                  ? 'Watchlist full (max 4 tributes)'
                                  : `Pin ${r.name} to Watchlist`
                              }
                              aria-label={
                                watchedTributeIds.includes(r.id)
                                  ? `Unpin ${r.name} from Watchlist`
                                  : `Pin ${r.name} to Watchlist`
                              }
                              className={`p-1 rounded border cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition-colors ${
                                watchedTributeIds.includes(r.id)
                                  ? 'border-[#D4AF37]/70 bg-[#D4AF37]/15 text-[#D4AF37]'
                                  : 'border-[#2A3441] bg-[#0F1419] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60'
                              }`}
                            >
                              <Star
                                className={`w-3 h-3 ${
                                  watchedTributeIds.includes(r.id) ? 'fill-[#D4AF37]' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInspectTribute(r.id, r)}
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
                ))}

                {/* Current Teams in Play */}
                {sideRailTab === 'teams' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Teams
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {standingsTeams.length} Active
                    </span>
                  </div>

                  {standingsTeams.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active teams in play.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {standingsTeams.map((team) => {
                        const memberSnaps: TributeSnapshot[] =
                          team.memberIds && team.memberIds.length > 0
                            ? team.memberIds
                                .map((id) => standingsRosterById.get(id))
                                .filter((s): s is TributeSnapshot => Boolean(s))
                            : team.memberNames
                                .map((name) =>
                                  standingsRoster.find((r) => r.name === name)
                                )
                                .filter((s): s is TributeSnapshot => Boolean(s));
                        const teamColor =
                          team.teamColor ??
                          standingsRosterById.get(team.leaderId)?.nameColor ??
                          '#D4AF37';
                        return (
                          <div
                            key={team.id}
                            style={{
                              borderColor: hexToRgba(teamColor, 0.55),
                              backgroundColor: hexToRgba(teamColor, 0.06),
                            }}
                            className="p-2.5 rounded-lg border text-xs space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="font-bold truncate tribute-ink"
                                style={getTributeInkStyle(teamColor) as React.CSSProperties}
                              >
                                Team {team.leaderName}
                              </span>
                              <span className="font-mono tabular-nums text-[#94A3B8] shrink-0">
                                {getThemeLocationLabel(page.arenaThemeId, team.location)} · {team.memberNames.length}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {memberSnaps.map((m) => (
                                <StandingsTributeChip
                                  key={m.id}
                                  tribute={m}
                                  glowColors={standingsGlowsById.get(m.id) ?? []}
                                  isLeader={m.id === team.leaderId}
                                  onInspectTribute={handleInspectTribute}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}

                {/* Current Romances in Play */}
                {sideRailTab === 'romances' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Romances
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {standingsRomances.length} Active
                    </span>
                  </div>

                  {standingsRomances.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active romances in play.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {standingsRomances.map((rom) => {
                        const partnerIds =
                          rom.memberIds && rom.memberIds.length >= 2
                            ? rom.memberIds
                            : [rom.tributeAId, rom.tributeBId];
                        const partnerSnaps = partnerIds
                          .map((id) => standingsRosterById.get(id))
                          .filter((s): s is TributeSnapshot => Boolean(s));
                        return (
                          <div
                            key={rom.id}
                            className={`p-2.5 rounded-lg border text-xs space-y-2 ${
                              rom.isSecretAffair
                                ? 'border-[#F59E0B]/40 bg-[#F59E0B]/[0.05]'
                                : 'border-[#EC4899]/40 bg-[#EC4899]/[0.05]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  rom.isSecretAffair
                                    ? 'text-[#F59E0B]'
                                    : 'text-[#F472B6]'
                                }`}
                              >
                                <Heart className="w-3 h-3 shrink-0" />
                                {rom.isSecretAffair
                                  ? 'Secret Affair'
                                  : partnerSnaps.length >= 3
                                  ? `Polycule (${partnerSnaps.length})`
                                  : 'Romance'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {partnerSnaps.map((p) => (
                                <StandingsTributeChip
                                  key={p.id}
                                  tribute={p}
                                  glowColors={standingsGlowsById.get(p.id) ?? []}
                                  onInspectTribute={handleInspectTribute}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}

                {/* Tribute Locations */}
                {sideRailTab === 'locations' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Locations
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {standingsAliveCount} Placed
                    </span>
                  </div>

                  <div className="divide-y divide-[#2A3441]">
                    {(page.arenaThemeId === 'original_capitol_arena'
                      ? (['cornucopia'] as LocationId[])
                      : LOCATION_ORDER
                    ).map((loc) => {
                      const here = standingsRoster.filter(
                        (r) => r.alive && r.location === loc
                      );
                      return (
                        <div
                          key={loc}
                          className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1.5"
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
                            <div className="flex flex-wrap gap-1.5">
                              {here.map((r) => (
                                <StandingsTributeChip
                                  key={r.id}
                                  tribute={r}
                                  glowColors={standingsGlowsById.get(r.id) ?? []}
                                  onInspectTribute={handleInspectTribute}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                )}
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
        roster={page.rosterSnapshot}
        storyPages={pages}
        storyCutoff={{
          pageIndex: currentIndex,
          entryId: inspectedTarget?.entryId,
        }}
        arenaThemeId={page.arenaThemeId}
        onClose={() => setInspectedTarget(null)}
        onSpotlight={(tid) => {
          setSpotlightTributeId(tid);
          setSpotlightMode('filter');
        }}
        onInspectTribute={(tid) => handleInspectTribute(tid, undefined, inspectedTarget?.entryId)}
        onInspectCompanion={handleInspectCompanion}
        onInspectNpcAlly={handleInspectNpcAlly}
      />

      {/* Companion Animal Inspector Modal */}
      <CompanionInspectorModal
        companion={inspectedCompanion}
        roster={page.rosterSnapshot}
        onClose={() => setInspectedCompanion(null)}
        onInspectTribute={(tid) => handleInspectTribute(tid)}
      />

      {/* NPC Ally & Biome Boss Inspector Modal */}
      <EntityInspectorModal
        npcAlly={inspectedNpcAlly}
        boss={inspectedBoss}
        roster={page.rosterSnapshot}
        onClose={() => {
          setInspectedNpcAlly(null);
          setInspectedBoss(null);
        }}
        onInspectTribute={(tid) => handleInspectTribute(tid)}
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
