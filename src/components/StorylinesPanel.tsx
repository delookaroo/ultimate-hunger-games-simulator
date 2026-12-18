import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Flame,
  Heart,
  Radio,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  UserX,
} from 'lucide-react';
import {
  StorylineArc,
  StorylineCategory,
  StorylineHeatTier,
  StorylineStatus,
  TributeSnapshot,
} from '../engine/types';
import { getStorylineHeatTierLabel } from '../engine/storylines';
import { TributeAvatar } from './TributeAvatar';

interface StorylinesPanelProps {
  storylines: StorylineArc[];
  rosterById: Map<string, TributeSnapshot>;
  onInspectTribute: (tributeId: string) => void;
  onFocusStoryline: (arc: StorylineArc) => void;
}

type StatusFilter = 'active' | 'all' | 'resolved';
type CategoryFilter = 'all' | StorylineCategory;

const CATEGORY_META: Record<
  StorylineCategory,
  {
    label: string;
    shortLabel: string;
    textClass: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  revenge: {
    label: 'Vengeance Hunt',
    shortLabel: 'Vengeance',
    textClass: 'text-[#F87171]',
    icon: Crosshair,
  },
  rivalry: {
    label: 'Blood Feud',
    shortLabel: 'Rivalries',
    textClass: 'text-[#FB923C]',
    icon: Swords,
  },
  betrayal: {
    label: 'Traitor Reckoning',
    shortLabel: 'Betrayals',
    textClass: 'text-[#C084FC]',
    icon: UserX,
  },
  romance: {
    label: 'Star-Crossed Romance',
    shortLabel: 'Romances',
    textClass: 'text-[#F472B6]',
    icon: Heart,
  },
  alliance: {
    label: 'Power Bloc',
    shortLabel: 'Alliances',
    textClass: 'text-[#38BDF8]',
    icon: Shield,
  },
  streak: {
    label: 'Arena Legend',
    shortLabel: 'Streaks',
    textClass: 'text-[#D4AF37]',
    icon: Flame,
  },
};

const CATEGORY_FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Arcs' },
  { id: 'revenge', label: 'Vengeance' },
  { id: 'rivalry', label: 'Rivalries' },
  { id: 'betrayal', label: 'Betrayals' },
  { id: 'romance', label: 'Romances' },
  { id: 'alliance', label: 'Alliances' },
  { id: 'streak', label: 'Streaks' },
];

function getStatusLabel(status: StorylineStatus): string {
  switch (status) {
    case 'escalating':
      return 'Escalating';
    case 'active':
      return 'Active';
    case 'resolved':
      return 'Paid Off';
    case 'tragic':
    default:
      return 'Tragic End';
  }
}

function getStatusTextClass(status: StorylineStatus): string {
  switch (status) {
    case 'escalating':
      return 'text-[#FB923C]';
    case 'active':
      return 'text-[#34D399]';
    case 'resolved':
      return 'text-[#D4AF37]';
    case 'tragic':
    default:
      return 'text-[#F87171]';
  }
}

function getHeatBarFillClass(tier: StorylineHeatTier): string {
  switch (tier) {
    case 'capitol_obsession':
      return 'bg-gradient-to-r from-[#D4AF37] via-[#F97316] to-[#EF4444]';
    case 'prime_time':
      return 'bg-gradient-to-r from-[#D4AF37] to-[#F59E0B]';
    case 'heating_up':
      return 'bg-[#38BDF8]';
    case 'spark':
    default:
      return 'bg-[#64748B]';
  }
}

function getHeatTierTextClass(tier: StorylineHeatTier): string {
  switch (tier) {
    case 'capitol_obsession':
      return 'text-[#FCA5A5]';
    case 'prime_time':
      return 'text-[#F5D76E]';
    case 'heating_up':
      return 'text-[#7DD3FC]';
    case 'spark':
    default:
      return 'text-[#94A3B8]';
  }
}

function isArcLive(arc: StorylineArc): boolean {
  return arc.status === 'active' || arc.status === 'escalating';
}

export const StorylinesPanel: React.FC<StorylinesPanelProps> = ({
  storylines,
  rosterById,
  onInspectTribute,
  onFocusStoryline,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [expandedArcIds, setExpandedArcIds] = useState<Record<string, boolean>>({});

  const stats = useMemo(() => {
    let activeCount = 0;
    let resolvedCount = 0;
    let primeTimeCount = 0;
    let totalClashes = 0;
    let totalBuzz = 0;
    for (const arc of storylines) {
      if (isArcLive(arc)) {
        activeCount += 1;
        if (arc.heat >= 60) primeTimeCount += 1;
      } else {
        resolvedCount += 1;
      }
      totalClashes += arc.clashCount;
      totalBuzz += arc.totalSponsorBuzzAwarded ?? 0;
    }
    return {
      activeCount,
      resolvedCount,
      primeTimeCount,
      totalClashes,
      totalBuzz: Math.round(totalBuzz * 10) / 10,
    };
  }, [storylines]);

  // If user is on 'active' filter and all arcs have resolved (e.g. final results),
  // gracefully show all arcs when there are zero active arcs but resolved arcs exist.
  const effectiveStatusFilter: StatusFilter =
    statusFilter === 'active' && stats.activeCount === 0 && stats.resolvedCount > 0
      ? 'all'
      : statusFilter;

  const filteredStorylines = useMemo(() => {
    return storylines.filter((arc) => {
      if (effectiveStatusFilter === 'active' && !isArcLive(arc)) return false;
      if (effectiveStatusFilter === 'resolved' && isArcLive(arc)) return false;
      if (categoryFilter !== 'all' && arc.category !== categoryFilter) return false;
      return true;
    });
  }, [storylines, effectiveStatusFilter, categoryFilter]);

  const toggleExpanded = (arcId: string) => {
    setExpandedArcIds((prev) => ({ ...prev, [arcId]: !prev[arcId] }));
  };

  if (storylines.length === 0) {
    return (
      <div className="py-10 px-4 text-center space-y-2 border border-dashed border-[#2A3441] rounded-lg bg-[#0F1419]/40">
        <Radio className="w-6 h-6 text-[#64748B] mx-auto" />
        <p className="text-sm font-semibold text-[#E6ECF2]">
          No Capitol Storylines Yet
        </p>
        <p className="text-xs text-[#94A3B8] max-w-md mx-auto leading-relaxed">
          As blood feuds, betrayals, star-crossed romances, power blocs, and killing
          streaks emerge, the Capitol Broadcast Desk tracks their heat, cross-region
          hunts, vendetta showdowns, and sponsor buzz here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Broadcast Desk Summary Strip (Unboxed hairline metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-[#2A3441]">
        <div className="space-y-0.5">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
            Active Arcs
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-[#F8FAFC]">
            {stats.activeCount}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
            Prime Time+
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-[#F5D76E]">
            {stats.primeTimeCount}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
            Vendetta Clashes
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-[#FB923C]">
            {stats.totalClashes}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
            Sponsor Buzz Paid
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-[#34D399]">
            +{stats.totalBuzz.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="space-y-2.5 pb-3 border-b border-[#2A3441]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-lg border border-[#2A3441] bg-[#0F1419] p-0.5">
            {(
              [
                { id: 'active', label: `Active (${stats.activeCount})` },
                { id: 'all', label: `All (${storylines.length})` },
                { id: 'resolved', label: `Resolved (${stats.resolvedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                aria-pressed={effectiveStatusFilter === opt.id}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveStatusFilter === opt.id
                    ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
            Showing {filteredStorylines.length} of {storylines.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_FILTER_OPTIONS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              aria-pressed={categoryFilter === cat.id}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-[#D4AF37] text-[#0F1419] border-[#D4AF37] font-semibold'
                  : 'bg-[#0F1419] text-[#94A3B8] border-[#2A3441] hover:text-[#F8FAFC] hover:border-[#475569]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Storyline Arc List */}
      {filteredStorylines.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <p className="text-sm text-[#94A3B8]">
            No storylines match the current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setCategoryFilter('all');
            }}
            className="text-xs font-medium text-[#D4AF37] hover:underline cursor-pointer"
          >
            Show all storylines
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStorylines.map((arc) => {
            const meta = CATEGORY_META[arc.category];
            const CategoryIcon = meta.icon;
            const live = isArcLive(arc);
            const isExpanded = Boolean(expandedArcIds[arc.id]);
            const visibleBeats = isExpanded ? arc.beats : arc.beats.slice(-3);
            const hiddenBeatsCount = Math.max(0, arc.beats.length - visibleBeats.length);
            const hunterSet = new Set(arc.hunterIds ?? []);
            const targetSet = new Set(arc.targetIds ?? []);

            return (
              <article
                key={arc.id}
                className={`rounded-lg border border-[#2A3441] p-4 space-y-3 transition-colors ${
                  live ? 'bg-[#0F1419]/85' : 'bg-[#0F1419]/45 opacity-90'
                }`}
              >
                {/* Top Metadata + Actions */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium">
                      <span className={`inline-flex items-center gap-1.5 ${meta.textClass}`}>
                        <CategoryIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="text-[#475569]" aria-hidden="true">
                        ·
                      </span>
                      <span className={getStatusTextClass(arc.status)}>
                        {getStatusLabel(arc.status)}
                      </span>
                      <span className="text-[#475569]" aria-hidden="true">
                        ·
                      </span>
                      <span className={getHeatTierTextClass(arc.heatTier)}>
                        {getStorylineHeatTierLabel(arc.heatTier)}
                      </span>
                      {arc.clashCount > 0 && (
                        <>
                          <span className="text-[#475569]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#CBD5E1] font-mono tabular-nums">
                            {arc.clashCount} {arc.clashCount === 1 ? 'clash' : 'clashes'}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-[#F8FAFC] leading-snug">
                      {arc.title}
                    </h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      {arc.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFocusStoryline(arc)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#CBD5E1] hover:text-[#F5D76E] hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title="Filter the Arena Chronicle to entries involving this storyline's cast"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Focus in Chronicle
                  </button>
                </div>

                {/* Capitol Heat Gauge & Active Simulation Mechanics */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#94A3B8] font-medium inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                      Capitol Heat
                    </span>
                    <span className="font-mono tabular-nums text-[#E6ECF2] font-semibold">
                      {arc.heat}/100
                      {arc.totalSponsorBuzzAwarded > 0 && (
                        <span className="text-[#34D399] font-normal ml-2">
                          +{arc.totalSponsorBuzzAwarded.toFixed(1)} sponsor buzz
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#1E293B] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getHeatBarFillClass(
                        arc.heatTier
                      )}`}
                      style={{ width: `${Math.max(4, Math.min(100, arc.heat))}%` }}
                    />
                  </div>
                  {live && arc.activeEffects.length > 0 && (
                    <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                      <span className="text-[#CBD5E1] font-medium">Live Mechanics: </span>
                      {arc.activeEffects.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Tribute Cast Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {arc.tributeIds.map((tid) => {
                    const snap = rosterById.get(tid);
                    if (!snap) return null;
                    const isHunter =
                      (arc.category === 'revenge' || arc.category === 'betrayal') &&
                      hunterSet.has(tid) &&
                      !targetSet.has(tid);
                    const isTarget =
                      (arc.category === 'revenge' || arc.category === 'betrayal') &&
                      targetSet.has(tid) &&
                      !hunterSet.has(tid);
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onInspectTribute(tid)}
                        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs transition-colors cursor-pointer ${
                          snap.alive
                            ? 'bg-[#131920] border-[#2A3441] text-[#E6ECF2] hover:border-[#D4AF37]/60'
                            : 'bg-[#0F1419] border-[#2A3441]/60 text-[#64748B] hover:border-[#475569]'
                        }`}
                        title={`Inspect ${snap.name} (District ${snap.district})`}
                      >
                        <TributeAvatar
                          src={snap.avatarUrl}
                          name={snap.name}
                          size="xs"
                          grayscale={!snap.alive}
                          showFallback
                        />
                        <span className={snap.alive ? 'font-medium' : 'line-through'}>
                          {snap.name}
                        </span>
                        <span className="text-[10px] font-mono text-[#64748B]">
                          D{snap.district}
                        </span>
                        {!snap.alive && (
                          <Skull
                            className="w-3 h-3 text-[#94A3B8]"
                            aria-label="Deceased"
                          />
                        )}
                        {snap.alive && isHunter && (
                          <span className="text-[10px] text-[#F87171] font-medium">
                            Hunter
                          </span>
                        )}
                        {snap.alive && isTarget && (
                          <span className="text-[10px] text-[#FBBF24] font-medium">
                            Target
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Story Arc Timeline */}
                {arc.beats.length > 0 && (
                  <div className="pt-2 border-t border-[#2A3441] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B]">
                        Arc Timeline
                      </span>
                      {arc.beats.length > 3 && (
                        <button
                          type="button"
                          onClick={() => toggleExpanded(arc.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D4AF37] hover:underline cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              Show latest
                              <ChevronUp className="w-3 h-3" />
                            </>
                          ) : (
                            <>
                              Show full arc ({hiddenBeatsCount} earlier)
                              <ChevronDown className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <ol className="border-l border-[#2A3441] pl-3 space-y-1.5">
                      {visibleBeats.map((beat) => (
                        <li
                          key={beat.id}
                          className="text-xs leading-relaxed text-[#CBD5E1] flex flex-wrap items-baseline gap-x-2"
                        >
                          <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                            {beat.phaseLabel}
                          </span>
                          <span
                            className={
                              beat.kind === 'payoff'
                                ? 'text-[#F5D76E] font-medium'
                                : beat.kind === 'tragedy'
                                ? 'text-[#FCA5A5]'
                                : beat.kind === 'clash'
                                ? 'text-[#FDBA74]'
                                : 'text-[#CBD5E1]'
                            }
                          >
                            {beat.text}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {arc.resolutionSummary && !live && (
                  <div className="pt-2 border-t border-[#2A3441] text-xs text-[#94A3B8]">
                    <span className="text-[#E6ECF2] font-medium">Outcome: </span>
                    {arc.resolutionSummary}
                    {arc.resolvedPhaseLabel && (
                      <span className="text-[#64748B] font-mono ml-1.5">
                        ({arc.resolvedPhaseLabel})
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
